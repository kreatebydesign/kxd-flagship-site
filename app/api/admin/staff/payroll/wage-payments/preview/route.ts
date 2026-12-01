import { NextResponse } from "next/server";
import { requireStaffCapabilityApi } from "@/lib/staff/guard";
import { staffWagePaymentErrorResponse } from "@/lib/staff-pay/wage-payments/api-errors";
import { planAutoWageAllocations } from "@/lib/staff-pay/wage-payments/auto-allocate-wage-payment";
import { listUnsettledPayableSourcesForStaff } from "@/lib/staff-pay/wage-payments/list-payable-sources";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const gated = await requireStaffCapabilityApi("admin.payroll.review", request);
  if (gated instanceof NextResponse) return gated;

  try {
    const body = (await request.json()) as {
      staffUserId?: number;
      declaredTotalCents?: number;
    };
    const staffUserId = Number(body.staffUserId);
    const declaredTotalCents = Number(body.declaredTotalCents);
    if (!Number.isFinite(staffUserId) || staffUserId <= 0) {
      return NextResponse.json({ success: false, error: "Employee is required." }, { status: 400 });
    }
    if (!Number.isFinite(declaredTotalCents) || declaredTotalCents <= 0) {
      return NextResponse.json({ success: false, error: "Amount is required." }, { status: 400 });
    }

    const unsettled = await listUnsettledPayableSourcesForStaff(staffUserId);
    const plan = planAutoWageAllocations(declaredTotalCents, unsettled);

    const allocationLabels = plan.allocations.map((alloc) => {
      const match = unsettled.find((u) => {
        if (
          alloc.sourceKind === "time_shift" &&
          "shiftId" in alloc &&
          u.shiftId === alloc.shiftId
        ) {
          return true;
        }
        if (
          alloc.sourceKind === "historical_entry" &&
          "historicalEntryId" in alloc &&
          u.historicalEntryId === alloc.historicalEntryId
        ) {
          return true;
        }
        if (alloc.sourceKind === "rounding_true_up" && u.sourceKind === "rounding_true_up") {
          return true;
        }
        return false;
      });
      const grossCents =
        alloc.allocatedGrossCents ??
        (match?.outstandingGrossCents ?? 0);
      return {
        label: match?.label ?? "Wage line",
        grossCents,
      };
    });

    return NextResponse.json({
      success: true,
      plan: {
        allocatedCents: plan.allocatedCents,
        unresolvedExcessCents: plan.unresolvedExcessCents,
        allocationLabels,
      },
    });
  } catch (error) {
    const mapped = staffWagePaymentErrorResponse(error);
    return NextResponse.json(
      { success: false, error: mapped.message },
      { status: mapped.status },
    );
  }
}