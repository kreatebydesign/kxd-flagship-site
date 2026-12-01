/**
 * Idempotent Tyler historical cash rows (does not touch wage payments or allocations).
 *   KXD_SERVER_ONLY_SHIM=1 DATABASE_URL=... npm run apply:tyler-historical-cash-dec-2026
 */
import {
  TYLER_NOVEMBER_30_PAYROLL_CASH_DISBURSEMENT,
  TYLER_RENT_ADVANCE_2026_11_30,
} from "../lib/staff-pay/historical/tyler-founder-settlement-dec-2026-fixture.ts";
import { TYLER_RETHWILL_STAFF_USER_ID } from "../lib/staff-pay/tyler-october-historical-reference.ts";
import { recordStaffCashDisbursement } from "../lib/staff-pay/cash-disbursements/record.ts";
import { recordStaffEmployeeAdvance } from "../lib/staff-pay/advances/record.ts";
import type { StaffActor } from "../lib/staff/types.ts";

const FOUNDER: StaffActor = {
  userId: 1,
  email: "matt@kreatebydesign.com",
  displayName: "Matt",
  role: "admin",
  staffRole: "none",
  onboardingCompletedAt: "2026-01-01T00:00:00.000Z",
};

async function main() {
  const cash = await recordStaffCashDisbursement(FOUNDER, {
    staffUserId: TYLER_RETHWILL_STAFF_USER_ID,
    amountCents: TYLER_NOVEMBER_30_PAYROLL_CASH_DISBURSEMENT.amountCents,
    disbursementKind: "payroll_settlement_cash",
    label: TYLER_NOVEMBER_30_PAYROLL_CASH_DISBURSEMENT.label,
    cashSentOn: TYLER_NOVEMBER_30_PAYROLL_CASH_DISBURSEMENT.cashSentOn,
    officialPayrollDate: TYLER_NOVEMBER_30_PAYROLL_CASH_DISBURSEMENT.officialPayrollDate,
    externalReference: TYLER_NOVEMBER_30_PAYROLL_CASH_DISBURSEMENT.externalReference,
    purposeNote: TYLER_NOVEMBER_30_PAYROLL_CASH_DISBURSEMENT.purposeNote,
  });
  console.log(
    cash.idempotent
      ? `Payroll cash disbursement already recorded (id ${cash.id}).`
      : `Recorded payroll cash disbursement id ${cash.id}.`,
  );

  const adv = await recordStaffEmployeeAdvance(FOUNDER, {
    staffUserId: TYLER_RETHWILL_STAFF_USER_ID,
    originalCents: TYLER_RENT_ADVANCE_2026_11_30.originalCents,
    issuedOn: TYLER_RENT_ADVANCE_2026_11_30.issuedOn,
    purpose: TYLER_RENT_ADVANCE_2026_11_30.purpose,
    externalReference: TYLER_RENT_ADVANCE_2026_11_30.externalReference,
    ownerNote:
      "Founder confirms $300 rent advance issued Nov 30, 2026. Repayable to KXD. Not wage debt.",
  });
  console.log(
    adv.idempotent ? `Advance already recorded (id ${adv.id}).` : `Recorded advance id ${adv.id}.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});