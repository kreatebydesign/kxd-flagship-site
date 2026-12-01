import { NextResponse } from "next/server";
import { requireStaffCapabilityApi } from "@/lib/staff/guard";
import { loadStaffEmployeeAdvanceSummary } from "@/lib/staff-pay/advances/load";
import { recordStaffEmployeeAdvance } from "@/lib/staff-pay/advances/record";
import { STAFF_ADVANCE_DISCLAIMER } from "@/lib/staff-pay/advances/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const gated = await requireStaffCapabilityApi("admin.payroll.review", request);
  if (gated instanceof NextResponse) return gated;

  const url = new URL(request.url);
  const staffUserId = Number(url.searchParams.get("staffUserId"));
  if (!Number.isFinite(staffUserId) || staffUserId <= 0) {
    return NextResponse.json({ success: false, error: "staffUserId is required." }, { status: 400 });
  }

  const summary = await loadStaffEmployeeAdvanceSummary(staffUserId);
  return NextResponse.json({ success: true, staffUserId, summary, disclaimer: STAFF_ADVANCE_DISCLAIMER });
}

export async function POST(request: Request) {
  const gated = await requireStaffCapabilityApi("admin.payroll.review", request);
  if (gated instanceof NextResponse) return gated;

  try {
    const body = (await request.json()) as {
      staffUserId?: number;
      originalCents?: number;
      issuedOn?: string;
      purpose?: string;
      externalReference?: string;
      ownerNote?: string | null;
    };
    const staffUserId = Number(body.staffUserId);
    if (!Number.isFinite(staffUserId) || staffUserId <= 0) {
      return NextResponse.json({ success: false, error: "Employee is required." }, { status: 400 });
    }
    const result = await recordStaffEmployeeAdvance(gated.actor, {
      staffUserId,
      originalCents: Number(body.originalCents),
      issuedOn: String(body.issuedOn ?? ""),
      purpose: String(body.purpose ?? ""),
      externalReference: String(body.externalReference ?? ""),
      ownerNote: body.ownerNote ?? null,
    });
    return NextResponse.json({ success: true, ...result, disclaimer: STAFF_ADVANCE_DISCLAIMER });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not record advance.";
    const status = message.includes("MIGRATION") ? 503 : 400;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}