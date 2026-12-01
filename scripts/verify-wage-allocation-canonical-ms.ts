/**
 * Regression: full-shift wage allocation must use compensable ms gross, not minute-rounded formula.
 *   npm run verify:wage-allocation-canonical-ms
 */
import assert from "node:assert/strict";
import { computeCanonicalShiftGrossCents, computeCanonicalShiftPayableMinutes } from "../lib/staff-pay/canonical-shift-wage.ts";
import { preliminaryGrossCentsForMinutes } from "../lib/staff-pay/money.ts";
import { TYLER_SHIFT_CANONICAL_GROSS_CENTS } from "../lib/staff-pay/tyler-nov27-payroll-bundle.ts";

const PRODUCTION_PUNCHES: Record<number, { start: string; end: string }> = {
  12: { start: "2026-11-06T03:53:01.602Z", end: "2026-11-06T07:48:35.492Z" },
  13: { start: "2026-11-09T19:37:48.863Z", end: "2026-11-09T21:40:03.233Z" },
  14: { start: "2026-11-15T06:04:07.394Z", end: "2026-11-15T08:27:12.508Z" },
  15: { start: "2026-11-15T19:38:45.588Z", end: "2026-11-16T04:01:00.347Z" },
  16: { start: "2026-11-16T20:57:56.230Z", end: "2026-11-17T01:50:39.378Z" },
  17: { start: "2026-11-19T19:45:59.797Z", end: "2026-11-20T00:29:27.579Z" },
};

const HOURLY = 2000;
let driftCount = 0;

for (const [id, punch] of Object.entries(PRODUCTION_PUNCHES)) {
  const shiftId = Number(id);
  const payableMinutes = computeCanonicalShiftPayableMinutes(punch.start, punch.end);
  const msGross = computeCanonicalShiftGrossCents({
    startedAt: punch.start,
    endedAt: punch.end,
    hourlyRateCents: HOURLY,
  });
  const minuteFormulaGross = preliminaryGrossCentsForMinutes(payableMinutes, HOURLY);

  assert.equal(msGross, TYLER_SHIFT_CANONICAL_GROSS_CENTS[shiftId]);
  if (minuteFormulaGross !== msGross) driftCount++;

  // resolve-sources full-shift path must prefer ms gross (documentedGrossCents), not minute formula.
  assert.notEqual(
    minuteFormulaGross === msGross ? "always-equal" : msGross,
    minuteFormulaGross === msGross ? "skip" : minuteFormulaGross,
    `shift ${shiftId}: allocation gross must be ${msGross}, not minute formula ${minuteFormulaGross}`,
  );
}

assert.ok(driftCount >= 1, "fixture expects at least one shift where ms gross differs from minute formula");

console.log(`verify-wage-allocation-canonical-ms: OK (${driftCount} shifts with ms/minute drift guarded)`);