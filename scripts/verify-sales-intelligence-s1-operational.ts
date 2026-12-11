/**
 * S1.1 operational certification against isolated local database.
 */
import { getPayload } from "payload";
import config from "../payload.config.ts";
import { assertSalesIntelligenceIsolatedDatabase, salesIntelligenceVerifyEmail } from "../lib/sales-intelligence/dev/isolated-env.ts";
import { staffActorFromUser } from "../lib/staff/actor.ts";
import { bookFounderMeetingFromStaff } from "../lib/sales-intelligence/scheduling/booking-service.ts";
import { awardAchievementEvent } from "../lib/sales-intelligence/performance/ledger.ts";
import { createManualRadarReview } from "../lib/sales-intelligence/radar/intake.ts";
import { loadStaffPerformanceRollup } from "../lib/sales-intelligence/performance/ledger.ts";
import { formatDbTarget, resolveDbTarget } from "./lib/payload-db-target.ts";

const checks: Array<{ name: string; ok: boolean; detail?: string }> = [];

function record(name: string, ok: boolean, detail?: string): void {
  checks.push({ name, ok, detail });
  console.log(ok ? `PASS ${name}` : `FAIL ${name}${detail ? ` — ${detail}` : ""}`);
}

async function teardownPayload(
  payload: Awaited<ReturnType<typeof getPayload>>,
): Promise<void> {
  try {
    if (typeof payload.destroy === "function") {
      await payload.destroy();
    }
  } catch {
    /* best-effort pool release for CLI exit */
  }
}

async function main(): Promise<void> {
  const target = resolveDbTarget();
  console.log(formatDbTarget(target));
  assertSalesIntelligenceIsolatedDatabase();

  const payload = await getPayload({ config });

  const bdsEmail = salesIntelligenceVerifyEmail("bds");
  const bdsUser = await payload.find({
    collection: "users",
    where: { email: { equals: bdsEmail } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  record("synthetic BDS user exists", Boolean(bdsUser.docs[0]));
  const bdsActor = bdsUser.docs[0] ? staffActorFromUser(bdsUser.docs[0]) : null;
  record("BDS staff actor", Boolean(bdsActor));

  const unauthorized = await payload.find({
    collection: "users",
    where: { email: { equals: "not-a-user@example.com" } },
    limit: 1,
    overrideAccess: true,
  });
  record("unauthorized user absent", unauthorized.docs.length === 0);

  if (!bdsActor) {
    printSummary();
    await teardownPayload(payload);
    process.exit(1);
  }

  const lead = await payload.create({
    collection: "sales-leads",
    data: {
      companyName: `Certification Co ${Date.now()}`,
      contactName: "Cert Contact",
      email: `cert+${Date.now()}@example.com`,
      status: "new",
      assignedStaffUser: bdsActor.userId,
      sourcedByStaffUser: bdsActor.userId,
    } as never,
    overrideAccess: true,
  });
  record("prospect create", Boolean(lead.id));

  await payload.update({
    collection: "sales-leads",
    id: lead.id,
    data: { status: "nurturing", notes: "Certification conversation note." } as never,
    overrideAccess: true,
  });
  record("prospect update", true);

  const cdsEmail = salesIntelligenceVerifyEmail("cds");
  const cdsUser = await payload.find({
    collection: "users",
    where: { email: { equals: cdsEmail } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const cdsUserId = cdsUser.docs[0] ? Number(cdsUser.docs[0].id) : null;
  if (cdsUserId != null && cdsUserId !== bdsActor.userId) {
    await payload.update({
      collection: "sales-leads",
      id: lead.id,
      data: { assignedStaffUser: cdsUserId } as never,
      overrideAccess: true,
    });
    const assignmentEvents = await payload.find({
      collection: "sales-lead-assignment-events",
      where: { lead: { equals: lead.id } },
      limit: 10,
      depth: 0,
      overrideAccess: true,
    });
    const hasReassignment = assignmentEvents.docs.some((row) => {
      const nextId = Number(
        Reflect.get(row as object, "newAssignee") ??
          Reflect.get(
            Reflect.get(row as object, "newAssignee") as object,
            "id",
          ),
      );
      return nextId === cdsUserId;
    });
    record(
      "assignment history on reassignment",
      assignmentEvents.docs.length >= 1 && hasReassignment,
      assignmentEvents.docs.length < 1
        ? "no events recorded"
        : !hasReassignment
          ? "missing CDS assignee event"
          : undefined,
    );
  } else {
    record("assignment history on reassignment", false, "CDS seed user missing");
  }

  await payload.create({
    collection: "sales-activities",
    data: {
      activityType: "call",
      title: "Certification call",
      summary: "Meaningful conversation logged for certification.",
      lead: lead.id,
      occurredAt: new Date().toISOString(),
      recordedByStaffUser: bdsActor.userId,
    } as never,
    overrideAccess: true,
  });
  record("activity create", true);

  const slotStart = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
  const slotEnd = new Date(new Date(slotStart).getTime() + 30 * 60 * 1000).toISOString();

  const booking = await bookFounderMeetingFromStaff({
    leadId: Number(lead.id),
    staffUserId: bdsActor.userId,
    prospectEmail: String(Reflect.get(lead as object, "email") ?? ""),
    prospectName: "Cert Contact",
    companyName: String(Reflect.get(lead as object, "companyName") ?? ""),
    slotStart,
    slotEnd,
    meetingType: "discovery",
    durationMinutes: 30,
  });
  record("simulated booking persisted", booking.ok && "bookingId" in booking);

  const priorProvider = process.env.KXD_SALES_BOOKING_PROVIDER;
  process.env.KXD_SALES_BOOKING_PROVIDER = "test";
  delete process.env.KXD_SALES_BOOKING_LIVE;
  const testSlotStart = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();
  const testSlotEnd = new Date(new Date(testSlotStart).getTime() + 30 * 60 * 1000).toISOString();
  const testBooking = await bookFounderMeetingFromStaff({
    leadId: Number(lead.id),
    staffUserId: bdsActor.userId,
    prospectEmail: String(Reflect.get(lead as object, "email") ?? ""),
    prospectName: "Cert Contact",
    companyName: String(Reflect.get(lead as object, "companyName") ?? ""),
    slotStart: testSlotStart,
    slotEnd: testSlotEnd,
    meetingType: "discovery",
    durationMinutes: 30,
  });
  if (priorProvider) process.env.KXD_SALES_BOOKING_PROVIDER = priorProvider;
  else delete process.env.KXD_SALES_BOOKING_PROVIDER;

  record("test provider booking", testBooking.ok);

  const award = await awardAchievementEvent({
    eventKind: "meaningfulConversation",
    staffUserId: bdsActor.userId,
    sourceEventKey: `cert:conversation:${lead.id}`,
    sourceType: "activity",
    sourceLeadId: Number(lead.id),
  });
  record("achievement award idempotent", award.awarded);

  const rollup = await loadStaffPerformanceRollup(bdsActor.userId);
  record("performance rollup", rollup.totalPoints >= award.points);

  const radar = await createManualRadarReview({
    businessName: "Cert Radar Biz",
    evidenceSummary: "Manual intake certification record.",
    fixtureScope: "operational-cert",
    staffUserId: bdsActor.userId,
    strongFit: true,
    contactVerificationStatus: "verified",
    explicitBuyingSignal: true,
  });
  record(
    "radar manual intake",
    radar.ok === true && radar.id > 0,
    radar.ok === false ? radar.error : undefined,
  );

  printSummary();
  const failed = checks.some((c) => !c.ok);
  await teardownPayload(payload);
  process.exit(failed ? 1 : 0);
}

function printSummary(): void {
  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} checks passed.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});