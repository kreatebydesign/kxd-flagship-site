import { NextResponse } from "next/server";
import { requireStaffCapabilityApi } from "@/lib/staff/guard";
import { loadStaffSalesDetail } from "@/lib/staff/sales/data";
import { bookFounderMeetingFromStaff } from "@/lib/sales-intelligence/scheduling/booking-service";
import { logSalesActivity } from "@/lib/sales/activities";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(
  request: Request,
  context: { params: Promise<{ leadId: string }> },
) {
  const gated = await requireStaffCapabilityApi("staff.sales.manage");
  if (gated instanceof NextResponse) return gated;

  const { leadId: rawId } = await context.params;
  const leadId = Number(rawId);
  if (!Number.isFinite(leadId) || leadId <= 0) {
    return NextResponse.json({ success: false, error: "Invalid prospect." }, { status: 400 });
  }

  const detail = await loadStaffSalesDetail(gated.actor, leadId);
  if (!detail) {
    return NextResponse.json({ success: false, error: "Prospect not found." }, { status: 404 });
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const slotStart = String(body.slotStart ?? "");
  const slotEnd = String(body.slotEnd ?? "");
  const durationMinutes = body.durationMinutes === 45 ? 45 : body.durationMinutes === 60 ? 60 : 30;

  if (!detail.prospect.email?.trim()) {
    return NextResponse.json(
      { success: false, error: "Prospect email is required before booking." },
      { status: 400 },
    );
  }

  const result = await bookFounderMeetingFromStaff({
    leadId,
    staffUserId: gated.actor.userId,
    prospectEmail: detail.prospect.email,
    prospectName: detail.prospect.contactName,
    companyName: detail.prospect.companyName,
    slotStart,
    slotEnd,
    meetingType: "discovery",
    durationMinutes,
    notes: body.notes != null ? String(body.notes) : null,
  });

  if (!result.ok) {
    return NextResponse.json(
      { success: false, error: result.message, code: result.code },
      { status: 400 },
    );
  }

  const activityTitle =
    result.status === "confirmed"
      ? "Founder meeting booking recorded"
      : "Founder meeting requested";

  await logSalesActivity({
    activityType: "meeting",
    title: activityTitle,
    summary: `${result.message} Slot: ${slotStart}${result.bookingId ? ` · Booking #${result.bookingId}` : ""}`,
    leadId,
    recordedByStaffUserId: gated.actor.userId,
  });

  return NextResponse.json({
    success: true,
    mode: result.mode,
    message: result.message,
    meetLink: result.meetLink,
    bookingId: result.bookingId,
    status: result.status,
  });
}