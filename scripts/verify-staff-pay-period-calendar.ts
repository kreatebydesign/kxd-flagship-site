/**
 * Pay period calendar — biweekly cadence and Nov 2026 period 4 anchor.
 *   npm run verify:staff-pay-period-calendar
 */
import assert from "node:assert/strict";
import { STAFF_PAYROLL_DEFAULTS } from "../lib/staff-pay/constants.ts";
import {
  nextRegularPeriodBounds,
  paydayAfterPeriodEnd,
  staffPayrollFoundationPeriods,
  verifiedNextRegularPeriodAfterNov2026,
} from "../lib/staff-pay/pay-period-calendar-math.ts";

const tz = STAFF_PAYROLL_DEFAULTS.timezone;

const period4 = verifiedNextRegularPeriodAfterNov2026(tz);
assert.equal(period4.periodStart, "2026-11-23");
assert.equal(period4.periodEnd, "2026-12-06");
assert.equal(period4.payday, "2026-12-11");

const from22 = nextRegularPeriodBounds("2026-11-22", tz);
assert.equal(from22.periodStart, "2026-11-23");
assert.equal(from22.periodEnd, "2026-12-06");
assert.equal(paydayAfterPeriodEnd(from22.periodEnd, tz), "2026-12-11");

const foundations = staffPayrollFoundationPeriods();
assert.equal(foundations.length, 3);
assert.equal(foundations[2]?.periodEnd, "2026-11-22");

console.log("verify-staff-pay-period-calendar: OK");