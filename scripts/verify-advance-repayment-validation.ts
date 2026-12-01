/**
 * Repayment amount guard (logic mirror).
 *   npm run verify:advance-repayment-validation
 */
import assert from "node:assert/strict";

function repaymentAllowed(outstandingCents: number, amountCents: number): boolean {
  return amountCents > 0 && amountCents <= outstandingCents;
}

assert.ok(repaymentAllowed(30_000, 30_000));
assert.ok(repaymentAllowed(30_000, 1));
assert.ok(!repaymentAllowed(30_000, 30_001));
assert.ok(!repaymentAllowed(0, 1));

console.log("verify-advance-repayment-validation: OK");