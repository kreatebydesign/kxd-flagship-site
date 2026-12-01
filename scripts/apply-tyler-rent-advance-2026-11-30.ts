/**
 * Idempotent: records Tyler $300 rent advance (Nov 30, 2026). Does not touch wage payments.
 *   npm run apply:tyler-rent-advance-2026-11-30
 * Requires migration 20261202 and production DATABASE_URL.
 */
import { TYLER_RENT_ADVANCE_2026_11_30 } from "../lib/staff-pay/historical/tyler-founder-settlement-dec-2026-fixture.ts";
import { TYLER_RETHWILL_STAFF_USER_ID } from "../lib/staff-pay/tyler-october-historical-reference.ts";
import { recordStaffEmployeeAdvance } from "../lib/staff-pay/advances/record.ts";
import type { StaffActor } from "../lib/staff/types.ts";

const FOUNDER_ACTOR: StaffActor = {
  userId: 1,
  email: "matt@kreatebydesign.com",
  displayName: "Matt",
  role: "admin",
  staffRole: "none",
  onboardingCompletedAt: "2026-01-01T00:00:00.000Z",
};

async function main() {
  const result = await recordStaffEmployeeAdvance(FOUNDER_ACTOR, {
    staffUserId: TYLER_RETHWILL_STAFF_USER_ID,
    originalCents: TYLER_RENT_ADVANCE_2026_11_30.originalCents,
    issuedOn: TYLER_RENT_ADVANCE_2026_11_30.issuedOn,
    purpose: TYLER_RENT_ADVANCE_2026_11_30.purpose,
    externalReference: TYLER_RENT_ADVANCE_2026_11_30.externalReference,
    ownerNote:
      "Founder confirms $300 employee advance for rent on Nov 30, 2026. Repayable to KXD. Not wage debt. No automatic payroll deduction.",
  });
  console.log(
    result.idempotent
      ? `Advance already recorded (id ${result.id}).`
      : `Recorded advance id ${result.id}.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});