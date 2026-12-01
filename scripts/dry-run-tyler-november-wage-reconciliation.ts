#!/usr/bin/env npx tsx
/**
 * Read-only Tyler Nov 2026 wage reconciliation packet for founder approval.
 * Does not write production or local DB.
 *
 *   npx tsx scripts/dry-run-tyler-november-wage-reconciliation.ts
 */
import {
  TYLER_NOVEMBER_2026_RECONCILIATION_PLANS,
  TYLER_NOVEMBER_RECONCILIATION_DISCLAIMER,
} from "../lib/staff-pay/wage-payments/tyler-november-2026-reconciliation-plan.ts";
import { formatUsdFromCents } from "../lib/staff-pay/money.ts";

console.log("# Tyler Rethwill — November wage reconciliation (dry run)\n");
console.log(TYLER_NOVEMBER_RECONCILIATION_DISCLAIMER);
console.log("");

for (const plan of TYLER_NOVEMBER_2026_RECONCILIATION_PLANS) {
  console.log(`## ${plan.label}`);
  console.log(`- Declared total: ${formatUsdFromCents(plan.declaredTotalCents)}`);
  console.log(`- Allocated wages: ${formatUsdFromCents(plan.allocatedCents)}`);
  console.log(`- Unresolved excess: ${formatUsdFromCents(plan.unresolvedExcessCents)}`);
  console.log(`- Settled at: ${plan.settledAt}`);
  console.log(`- Official payroll date: ${plan.officialPayrollDate}`);
  console.log(`- Reference placeholder: ${plan.externalReferencePlaceholder}`);
  console.log(`- Founder note: ${plan.founderNote}`);
  console.log("- Allocations:");
  for (const alloc of plan.allocations) {
    if (alloc.sourceKind === "rounding_true_up") {
      console.log(
        `  - rounding true-up period ${alloc.payPeriodId}: ${formatUsdFromCents(alloc.allocatedGrossCents)}`,
      );
    } else if (alloc.sourceKind === "time_shift") {
      const partial =
        "allocatedGrossCents" in alloc && alloc.allocatedGrossCents != null
          ? ` partial ${formatUsdFromCents(alloc.allocatedGrossCents)}`
          : " full shift";
      console.log(`  - shift ${alloc.shiftId}${partial}`);
    }
  }
  console.log("");
}

console.log(
  "Production: migrate 20261201_staff_wage_partial_allocations, then record via Staff Oversight with real bank references.",
);