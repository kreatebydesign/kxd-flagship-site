import type { StaffWagePayableSourceRef } from "./types";
import {
  TYLER_PERIOD_1_ROUNDING_TRUE_UP_CENTS,
  TYLER_SHIFT_CANONICAL_GROSS_CENTS,
} from "../tyler-nov27-payroll-bundle";

export type GreedyPaymentPlan = {
  declaredTotalCents: number;
  allocations: StaffWagePayableSourceRef[];
  allocatedCents: number;
  unresolvedExcessCents: number;
};

type GreedySource =
  | {
      kind: "rounding_true_up";
      payPeriodId: number;
      localDateKey: string;
      grossCents: number;
      minutes: number;
    }
  | { kind: "time_shift"; shiftId: number; grossCents: number };

function applyBudgetToSources(
  budgetCents: number,
  sources: GreedySource[],
): { allocations: StaffWagePayableSourceRef[]; allocatedCents: number; remainingBudget: number } {
  let remaining = budgetCents;
  const allocations: StaffWagePayableSourceRef[] = [];
  let allocated = 0;

  for (const source of sources) {
    if (remaining <= 0) break;
    if (source.kind === "rounding_true_up") {
      const take = Math.min(remaining, source.grossCents);
      allocations.push({
        sourceKind: "rounding_true_up",
        payPeriodId: source.payPeriodId,
        localDateKey: source.localDateKey,
        allocatedGrossCents: take,
        allocatedMinutes: source.minutes,
      });
      remaining -= take;
      allocated += take;
      continue;
    }

    const fullGross = source.grossCents;
    if (remaining >= fullGross) {
      allocations.push({ sourceKind: "time_shift", shiftId: source.shiftId });
      remaining -= fullGross;
      allocated += fullGross;
    } else {
      allocations.push({
        sourceKind: "time_shift",
        shiftId: source.shiftId,
        allocatedGrossCents: remaining,
      });
      allocated += remaining;
      remaining = 0;
    }
  }

  return { allocations, allocatedCents: allocated, remainingBudget: remaining };
}

/** Founder-reported Nov 2026 cash applied oldest-first against documented sources. */
export function buildTylerNovember2026GreedyPlans(): {
  nov21: GreedyPaymentPlan;
  nov30: GreedyPaymentPlan;
} {
  const orderedSources: GreedySource[] = [
    {
      kind: "rounding_true_up",
      payPeriodId: 1,
      localDateKey: "2026-10-25",
      grossCents: TYLER_PERIOD_1_ROUNDING_TRUE_UP_CENTS,
      minutes: 1,
    },
    ...([12, 13, 14, 15, 16, 17] as const).map((shiftId) => ({
      kind: "time_shift" as const,
      shiftId,
      grossCents: TYLER_SHIFT_CANONICAL_GROSS_CENTS[shiftId],
    })),
  ];

  const nov21Declared = 40_000;
  const first = applyBudgetToSources(nov21Declared, orderedSources);

  const settledByShift = new Map<number, number>();
  for (const alloc of first.allocations) {
    if (alloc.sourceKind !== "time_shift" || alloc.shiftId == null) continue;
    settledByShift.set(
      alloc.shiftId,
      (settledByShift.get(alloc.shiftId) ?? 0) +
        (alloc.allocatedGrossCents ?? TYLER_SHIFT_CANONICAL_GROSS_CENTS[alloc.shiftId]),
    );
  }

  const remainingSources: GreedySource[] = [];
  for (const shiftId of [16, 17] as const) {
    const documented = TYLER_SHIFT_CANONICAL_GROSS_CENTS[shiftId];
    const already = settledByShift.get(shiftId) ?? 0;
    const outstanding = Math.max(0, documented - already);
    if (outstanding > 0) {
      remainingSources.push({ kind: "time_shift", shiftId, grossCents: outstanding });
    }
  }

  const nov30Declared = 15_700;
  const second = applyBudgetToSources(nov30Declared, remainingSources);

  return {
    nov21: {
      declaredTotalCents: nov21Declared,
      allocations: first.allocations,
      allocatedCents: first.allocatedCents,
      unresolvedExcessCents: nov21Declared - first.allocatedCents,
    },
    nov30: {
      declaredTotalCents: nov30Declared,
      allocations: second.allocations,
      allocatedCents: second.allocatedCents,
      unresolvedExcessCents: nov30Declared - second.allocatedCents,
    },
  };
}