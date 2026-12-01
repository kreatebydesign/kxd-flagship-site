import type { StaffWagePayableSourceRef } from "./types";
import type { UnsettledPayableSourceView } from "./list-payable-sources";

export type AutoAllocationPlan = {
  allocations: StaffWagePayableSourceRef[];
  allocatedCents: number;
  unresolvedExcessCents: number;
};

/**
 * Oldest-first greedy application of declared cash to unsettled wage sources.
 * Supports partial shift lines when cash runs out mid-shift.
 */
export function planAutoWageAllocations(
  declaredTotalCents: number,
  unsettled: UnsettledPayableSourceView[],
): AutoAllocationPlan {
  if (declaredTotalCents <= 0) {
    throw new Error("WAGE_PAYMENT_TOTAL_INVALID");
  }

  let remaining = declaredTotalCents;
  const allocations: StaffWagePayableSourceRef[] = [];
  let allocatedCents = 0;

  const ordered = [...unsettled].sort((a, b) => a.sortKey.localeCompare(b.sortKey));

  for (const source of ordered) {
    if (remaining <= 0) break;
    const outstanding = source.outstandingGrossCents;
    if (outstanding <= 0) continue;

    if (source.sourceKind === "rounding_true_up") {
      const take = Math.min(remaining, outstanding);
      allocations.push({
        sourceKind: "rounding_true_up",
        payPeriodId: source.payPeriodId!,
        localDateKey: source.localDateKey,
        allocatedGrossCents: take,
        allocatedMinutes: 1,
      });
      remaining -= take;
      allocatedCents += take;
      continue;
    }

    if (source.sourceKind === "time_shift" && source.shiftId != null) {
      if (remaining >= outstanding) {
        allocations.push({ sourceKind: "time_shift", shiftId: source.shiftId });
        remaining -= outstanding;
        allocatedCents += outstanding;
      } else {
        allocations.push({
          sourceKind: "time_shift",
          shiftId: source.shiftId,
          allocatedGrossCents: remaining,
        });
        allocatedCents += remaining;
        remaining = 0;
      }
      continue;
    }

    if (source.sourceKind === "historical_entry" && source.historicalEntryId != null) {
      if (remaining >= outstanding) {
        allocations.push({
          sourceKind: "historical_entry",
          historicalEntryId: source.historicalEntryId,
        });
        remaining -= outstanding;
        allocatedCents += outstanding;
      } else {
        allocations.push({
          sourceKind: "historical_entry",
          historicalEntryId: source.historicalEntryId,
          allocatedGrossCents: remaining,
        });
        allocatedCents += remaining;
        remaining = 0;
      }
    }
  }

  if (allocatedCents <= 0) {
    throw new Error("WAGE_PAYMENT_NO_ALLOCATIONS");
  }

  return {
    allocations,
    allocatedCents,
    unresolvedExcessCents: Math.max(0, declaredTotalCents - allocatedCents),
  };
}