/**
 * Founder Dec 2026 settlement + advance constants (no production DB required).
 *   npm run verify:tyler-founder-settlement-dec-2026
 */
import assert from "node:assert/strict";
import {
  TYLER_LEDGER_EXCESS_NOT_EMPLOYEE_DEBT_CENTS,
  TYLER_NOVEMBER_30_PAYROLL_CASH_DISBURSEMENT,
  TYLER_RENT_ADVANCE_2026_11_30,
} from "../lib/staff-pay/historical/tyler-founder-settlement-dec-2026-fixture.ts";
import { TYLER_PAY_PERIOD_3_EARNED_GROSS_CENTS } from "../lib/staff-pay/tyler-nov27-payroll-bundle.ts";

assert.equal(TYLER_NOVEMBER_30_PAYROLL_CASH_DISBURSEMENT.amountCents, 44_793);
assert.equal(TYLER_NOVEMBER_30_PAYROLL_CASH_DISBURSEMENT.amountCents, TYLER_PAY_PERIOD_3_EARNED_GROSS_CENTS);
assert.equal(TYLER_RENT_ADVANCE_2026_11_30.originalCents, 30_000);
assert.equal(TYLER_LEDGER_EXCESS_NOT_EMPLOYEE_DEBT_CENTS, 2_922);
assert.ok(
  TYLER_NOVEMBER_30_PAYROLL_CASH_DISBURSEMENT.purposeNote.includes("wage payment allocations"),
);
assert.ok(TYLER_RENT_ADVANCE_2026_11_30.purpose.toLowerCase().includes("rent"));

assert.notEqual(
  TYLER_NOVEMBER_30_PAYROLL_CASH_DISBURSEMENT.amountCents +
    TYLER_RENT_ADVANCE_2026_11_30.originalCents,
  TYLER_NOVEMBER_30_PAYROLL_CASH_DISBURSEMENT.amountCents,
  "advance is separate from payroll cash disbursement",
);

console.log("verify-tyler-founder-settlement-dec-2026: OK");
console.log(`Nov 27 pay period attestation: $${(44_793 / 100).toFixed(2)}`);
console.log(`Rent advance: $${(30_000 / 100).toFixed(2)}`);
console.log(`Ledger excess (not debt): $${(2_922 / 100).toFixed(2)}`);