/**
 *   npm run verify:tyler-november-reconciliation-plan
 */
import assert from "node:assert/strict";
import {
  TYLER_NOVEMBER_2026_RECONCILIATION_PLANS,
} from "../lib/staff-pay/wage-payments/tyler-november-2026-reconciliation-plan.ts";

const [nov21, nov30] = TYLER_NOVEMBER_2026_RECONCILIATION_PLANS;

assert.equal(nov21.declaredTotalCents, 40_000);
assert.equal(nov21.allocatedCents, 40_000);
assert.equal(nov21.unresolvedExcessCents, 0);
assert.equal(nov30.declaredTotalCents, 15_700);
assert.equal(nov30.allocatedCents, 12_778);
assert.equal(nov30.unresolvedExcessCents, 2_922);
assert.equal(nov21.allocatedCents + nov30.allocatedCents, 52_778);
assert.equal(107_467 + nov21.allocatedCents + nov30.allocatedCents, 160_245);
assert.ok(nov30.requiresFounderExcessConfirmation);

assert.equal(nov21.declaredTotalCents, nov21.allocatedCents);
assert.equal(nov30.declaredTotalCents, nov30.allocatedCents + nov30.unresolvedExcessCents);

console.log("verify-tyler-november-reconciliation-plan: OK");