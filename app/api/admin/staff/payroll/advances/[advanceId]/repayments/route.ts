import { NextResponse } from "next/server";
import { requireStaffCapabilityApi } from "@/lib/staff/guard";
import { recordStaffEmployeeAdvanceRepayment } from "@/lib/staff-pay/advances/repay";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(
  request: Request,
  context: { params: Promise<{ advanceId: string }> },
) {
  const gated = await requireStaffCapabilityApi("admin.payroll.review", request);
  if (gated instanceof NextResponse) return gated;

  const { advanceId: advanceIdRaw } = await context.params;
  const advanceId = Number(advanceIdRaw);
  if (!Number.isFinite(advanceId) || advanceId <= 0) {
    return NextResponse.json({ success: false, error: "Invalid advance." }, { status: 400 });
  }

  try {
    const body = (await request.json()) as {
      amountCents?: number;
      repaidAt?: string;
      note?: string | null;
    };
    const result = await recordStaffEmployeeAdvanceRepayment(gated.actor, {
      advanceId,
      amountCents: Number(body.amountCents),
      repaidAt: String(body.repaidAt ?? new Date().toISOString()),
      note: body.note ?? null,
    });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not record repayment.";
    const status = message.includes("MIGRATION") ? 503 : 400;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}