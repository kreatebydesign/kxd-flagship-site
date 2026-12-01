/**
 *   npm run verify:canonical-payroll-tyler
 */
import assert from "node:assert/strict";
import { computeCanonicalShiftGrossCents } from "../lib/staff-pay/canonical-shift-wage.ts";
import {
  TYLER_NOV27_PAYDAY_SHIFT_IDS,
  tylerNov27PaydayBundleGrossCents,
  TYLER_SHIFT_CANONICAL_GROSS_CENTS,
  TYLER_PERIOD_1_ROUNDING_TRUE_UP_CENTS,
} from "../lib/staff-pay/tyler-nov27-payroll-bundle.ts";
import { buildTylerNovember2026GreedyPlans } from "../lib/staff-pay/wage-payments/greedy-wage-allocation-plan.ts";
import { planAutoWageAllocations } from "../lib/staff-pay/wage-payments/auto-allocate-wage-payment.ts";
import type { UnsettledPayableSourceView } from "../lib/staff-pay/wage-payments/list-payable-sources.ts";
import { formatUsdFromCents } from "../lib/staff-pay/money.ts";

const PRODUCTION_PUNCHES: Record<number, { start: string; end: string }> = {
  12: { start: "2026-11-06T03:53:01.602Z", end: "2026-11-06T07:48:35.492Z" },
  13: { start: "2026-11-09T19:37:48.863Z", end: "2026-11-09T21:40:03.233Z" },
  14: { start: "2026-11-15T06:04:07.394Z", end: "2026-11-15T08:27:12.508Z" },
  15: { start: "2026-11-15T19:38:45.588Z", end: "2026-11-16T04:01:00.347Z" },
  16: { start: "2026-11-16T20:57:56.230Z", end: "2026-11-17T01:50:39.378Z" },
  17: { start: "2026-11-19T19:45:59.797Z", end: "2026-11-20T00:29:27.579Z" },
};

for (const [id, punch] of Object.entries(PRODUCTION_PUNCHES)) {
  const shiftId = Number(id);
  const gross = computeCanonicalShiftGrossCents({
    startedAt: punch.start,
    endedAt: punch.end,
    hourlyRateCents: 2000,
  });
  assert.equal(gross, TYLER_SHIFT_CANONICAL_GROSS_CENTS[shiftId]);
}

const bundle = tylerNov27PaydayBundleGrossCents();
assert.equal(bundle, 52_688);
assert.equal(formatUsdFromCents(bundle), "$526.88");

const shiftsOnly = TYLER_NOV27_PAYDAY_SHIFT_IDS.reduce(
  (s, id) => s + TYLER_SHIFT_CANONICAL_GROSS_CENTS[id],
  0,
);
assert.equal(shiftsOnly, 52_645);
assert.equal(shiftsOnly, bundle - TYLER_PERIOD_1_ROUNDING_TRUE_UP_CENTS);

const { nov21, nov30 } = buildTylerNovember2026GreedyPlans();
assert.equal(nov21.declaredTotalCents, 40_000);
assert.equal(nov21.allocatedCents, 40_000);
assert.equal(nov21.unresolvedExcessCents, 0);
assert.equal(nov30.declaredTotalCents, 15_700);
assert.equal(nov30.allocatedCents, 12_778);
assert.equal(nov30.unresolvedExcessCents, 2_922);
assert.equal(nov21.allocatedCents + nov30.allocatedCents, 52_778);

const mockUnsettled: UnsettledPayableSourceView[] = [
  {
    sourceKind: "rounding_true_up",
    payPeriodId: 1,
    localDateKey: "2026-10-25",
    payableMinutes: 1,
    grossCents: 43,
    settledGrossCents: 0,
    outstandingGrossCents: 43,
    label: "rounding",
    sortKey: "2026-10-25:rounding:1",
  },
  {
    sourceKind: "time_shift",
    shiftId: 12,
    localDateKey: "2026-11-05",
    payableMinutes: 235,
    grossCents: 7852,
    settledGrossCents: 0,
    outstandingGrossCents: 7852,
    label: "shift 12",
    sortKey: "2026-11-05:shift:12",
  },
];
const auto = planAutoWageAllocations(8_000, mockUnsettled);
assert.equal(auto.allocatedCents, 43 + 7852);
assert.equal(auto.unresolvedExcessCents, 105);

console.log("verify-canonical-payroll-tyler: OK");
console.log(`Greedy-plan shift bundle (not paycheck label): ${formatUsdFromCents(bundle)}`);
console.log(`Nov 30 unresolved excess: ${formatUsdFromCents(nov30.unresolvedExcessCents)}`);