import "server-only";

import crypto from "node:crypto";
import { getPayload } from "payload";
import config from "@payload-config";
import { resolveSalesIntelligenceOrgContext } from "@/lib/sales-intelligence/org/context";
import { tryAwardAchievementForBooking } from "@/lib/sales-intelligence/performance/ledger";
import { ACTIVE_BOOKING_STATUSES } from "./booking-states";
import type { SalesBookingProviderMode } from "./booking-states";
import { runLiveGoogleBookingProvider } from "./providers/google-booking-provider";
import { runTestBookingProvider } from "./providers/test-booking-provider";
import type { StaffBookingRequest, StaffBookingResult } from "./staff-booking";
import { bookingStatusLabel } from "./booking-states";

function resolveProviderMode(): SalesBookingProviderMode {
  if (process.env.KXD_SALES_BOOKING_LIVE === "1") return "live";
  if (process.env.KXD_SALES_BOOKING_PROVIDER === "test") return "test";
  return "simulated";
}

function buildIdempotencyKey(
  leadId: number,
  slotStart: string,
  staffUserId: number,
): string {
  return crypto
    .createHash("sha256")
    .update(`${leadId}|${slotStart}|${staffUserId}`)
    .digest("hex")
    .slice(0, 48);
}

async function slotStillAvailable(slotStart: string, slotEnd: string): Promise<boolean> {
  const payload = await getPayload({ config });
  const conflicts = await payload.find({
    collection: "sales-meeting-bookings",
    where: {
      and: [
        { status: { in: [...ACTIVE_BOOKING_STATUSES] } },
        { slotStart: { equals: slotStart } },
      ],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  return conflicts.docs.length === 0;
}

export type PersistedStaffBookingResult = StaffBookingResult & {
  bookingId?: number;
  status?: string;
};

export async function bookFounderMeetingFromStaff(
  request: StaffBookingRequest & { staffUserId: number },
): Promise<PersistedStaffBookingResult> {
  if (!request.prospectEmail?.trim() || !request.slotStart?.trim()) {
    return {
      ok: false,
      code: "invalid_input",
      message: "Prospect email and time slot are required.",
    };
  }

  const providerMode = resolveProviderMode();
  const idempotencyKey = buildIdempotencyKey(
    request.leadId,
    request.slotStart,
    request.staffUserId,
  );

  const payload = await getPayload({ config });
  const existing = await payload.find({
    collection: "sales-meeting-bookings",
    where: { idempotencyKey: { equals: idempotencyKey } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (existing.docs[0]) {
    const doc = existing.docs[0];
    return {
      ok: true,
      mode: doc.providerMode === "live" ? "live" : "simulated",
      calendarEventId: doc.googleCalendarEventId ? String(doc.googleCalendarEventId) : null,
      meetLink: doc.meetLink ? String(doc.meetLink) : null,
      message: `Existing booking (${bookingStatusLabel(doc.status as never)}).`,
      bookingId: Number(doc.id),
      status: String(doc.status),
    };
  }

  if (!(await slotStillAvailable(request.slotStart, request.slotEnd))) {
    return {
      ok: false,
      code: "slot_taken",
      message: "That time is no longer available. Choose another slot.",
    };
  }

  const org = await resolveSalesIntelligenceOrgContext();
  const summary = `Founder discovery for ${request.companyName} (${bookingStatusLabel("requested")})`;

  const created = await payload.create({
    collection: "sales-meeting-bookings",
    data: {
      status: "requested",
      providerMode,
      idempotencyKey,
      lead: request.leadId,
      requestedByStaffUser: request.staffUserId,
      organizationId: org.organizationId,
      prospectEmail: request.prospectEmail.trim(),
      prospectName: request.prospectName,
      companyName: request.companyName,
      meetingType: request.meetingType,
      durationMinutes: request.durationMinutes,
      slotStart: request.slotStart,
      slotEnd: request.slotEnd,
      timezone: "America/Los_Angeles",
      notes: request.notes ?? undefined,
      staffVisibleSummary: summary,
    } as never,
    overrideAccess: true,
  });

  await payload.update({
    collection: "sales-meeting-bookings",
    id: created.id,
    data: { status: "pending_confirmation" } as never,
    overrideAccess: true,
  });

  let calendarEventId: string | null = null;
  let meetLink: string | null = null;
  let finalStatus: "confirmed" | "failed" = "confirmed";
  let providerErrorCode: string | null = null;
  let providerErrorMessage: string | null = null;

  if (providerMode === "simulated") {
    await payload.update({
      collection: "sales-meeting-bookings",
      id: created.id,
      data: {
        status: "confirmed",
        staffVisibleSummary: `Simulated founder discovery for ${request.companyName}. No calendar event was created.`,
      } as never,
      overrideAccess: true,
    });
    return {
      ok: true,
      mode: "simulated",
      calendarEventId: null,
      meetLink: null,
      message:
        "Booking saved in simulation mode. Status is confirmed for workflow testing only. No calendar event was created and scoreboard points for booked meetings are not awarded.",
      bookingId: Number(created.id),
      status: "confirmed",
    };
  }

  const providerOutcome =
    providerMode === "test"
      ? runTestBookingProvider({
          bookingId: Number(created.id),
          slotStart: request.slotStart,
        })
      : await runLiveGoogleBookingProvider({
          title: `KXD discovery · ${request.companyName}`,
          description: `Staff-requested founder discovery with ${request.prospectName}. Prospect: ${request.prospectEmail}`,
          slotStart: request.slotStart,
          slotEnd: request.slotEnd,
          prospectEmail: request.prospectEmail,
          createMeet: true,
        });

  if (!providerOutcome.ok) {
    finalStatus = "failed";
    providerErrorCode = providerOutcome.code;
    providerErrorMessage = providerOutcome.message;
  } else {
    calendarEventId = providerOutcome.calendarEventId;
    meetLink = providerOutcome.meetLink;
  }

  const staffSummary =
    finalStatus === "confirmed"
      ? `Founder discovery confirmed for ${request.companyName} at ${request.slotStart}.`
      : `Founder discovery could not be confirmed for ${request.companyName}.`;

  await payload.update({
    collection: "sales-meeting-bookings",
    id: created.id,
    data: {
      status: finalStatus,
      googleCalendarEventId: calendarEventId ?? undefined,
      meetLink: meetLink ?? undefined,
      providerErrorCode: providerErrorCode ?? undefined,
      providerErrorMessage: providerErrorMessage ?? undefined,
      staffVisibleSummary: staffSummary,
    } as never,
    overrideAccess: true,
  });

  if (finalStatus === "confirmed") {
    await tryAwardAchievementForBooking({
      bookingId: Number(created.id),
      staffUserId: request.staffUserId,
      leadId: request.leadId,
      providerMode,
    });
  }

  if (finalStatus === "failed") {
    return {
      ok: false,
      code: providerErrorCode ?? "booking_failed",
      message: providerErrorMessage ?? "Booking failed.",
      bookingId: Number(created.id),
      status: "failed",
    };
  }

  return {
    ok: true,
    mode: providerMode === "live" ? "live" : "simulated",
    calendarEventId,
    meetLink,
    message:
      providerMode === "test"
        ? "Test provider booking confirmed. No external calendar invitations were sent."
        : "Live calendar booking confirmed.",
    bookingId: Number(created.id),
    status: "confirmed",
  };
}

export async function updateFounderMeetingOutcome(input: {
  bookingId: number;
  outcome: "attended" | "no_show" | "cancelled";
  actorUserId: number;
}): Promise<{ ok: true } | { ok: false; message: string }> {
  const payload = await getPayload({ config });
  const doc = await payload.findByID({
    collection: "sales-meeting-bookings",
    id: input.bookingId,
    depth: 0,
    overrideAccess: true,
  });
  if (!doc) return { ok: false, message: "Booking not found." };

  const now = new Date().toISOString();
  const status =
    input.outcome === "attended"
      ? "attended"
      : input.outcome === "no_show"
        ? "no_show"
        : "cancelled";

  await payload.update({
    collection: "sales-meeting-bookings",
    id: input.bookingId,
    data: {
      status,
      attendedAt: input.outcome === "attended" ? now : undefined,
      cancelledAt: input.outcome === "cancelled" ? now : undefined,
      staffVisibleSummary: `Founder meeting ${status.replace("_", " ")} for ${String(doc.companyName)}.`,
    } as never,
    overrideAccess: true,
  });

  if (input.outcome === "attended" && doc.providerMode !== "simulated") {
    const staffId =
      typeof doc.requestedByStaffUser === "object" && doc.requestedByStaffUser
        ? Number((doc.requestedByStaffUser as { id: number }).id)
        : Number(doc.requestedByStaffUser);
    const leadId =
      typeof doc.lead === "object" && doc.lead
        ? Number((doc.lead as { id: number }).id)
        : Number(doc.lead);
    if (staffId && leadId) {
      await tryAwardAchievementForBooking({
        bookingId: input.bookingId,
        staffUserId: staffId,
        leadId,
        providerMode: doc.providerMode as SalesBookingProviderMode,
        attended: true,
      });
    }
  }

  return { ok: true };
}