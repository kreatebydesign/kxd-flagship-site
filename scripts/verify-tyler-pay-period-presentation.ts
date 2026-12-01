/**
 * Pay period presentation constants (Nov 27 paycheck ≠ allocation bundle).
 *   npm run verify:tyler-pay-period-presentation
 */
import assert from "node:assert/strict";
import {
  sumTylerShiftGrossCents,
  tylerNov27PaydayBundleGrossCents,
} from "../lib/staff-pay/tyler-nov27-payroll-bundle.ts";
import {
  TYLER_PAY_PERIOD_3_EARNED_GROSS_CENTS,
  TYLER_PAY_PERIOD_3_SHIFT_IDS,
} from "../lib/staff-pay/tyler-nov27-payroll-bundle.ts";

const period3FromShifts = sumTylerShiftGrossCents(TYLER_PAY_PERIOD_3_SHIFT_IDS);
assert.equal(period3FromShifts, 44_793);
assert.equal(TYLER_PAY_PERIOD_3_EARNED_GROSS_CENTS, 44_793);

const bundle = tylerNov27PaydayBundleGrossCents();
assert.equal(bundle, 52_688);
assert.notEqual(
  bundle,
  period3FromShifts,
  "UI must not label the Nov 27 paycheck as the greedy-plan shift bundle",
);

console.log("verify-tyler-pay-period-presentation: OK");
console.log(`Nov 27 pay period earned (Nov 9–22): $${(period3FromShifts / 100).toFixed(2)}`);
console.log(`Allocation-plan bundle (not paycheck label): $${(bundle / 100).toFixed(2)}`);