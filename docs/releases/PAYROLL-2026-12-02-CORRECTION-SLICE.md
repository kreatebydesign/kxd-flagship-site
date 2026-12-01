# Payroll correction slice (post–Nov reconciliation)

**Status:** Local QA complete. **Not deployed** with this document. **No production ledger writes.**

## Purpose

Ship code-only fixes after founder-approved Tyler November reconciliation:

- Canonical compensable-ms gross in wage allocation resolution (`resolve-sources`).
- Founder and employee UI: scheduled payday vs cash settlement date; internal ledger IDs vs bank confirmations.
- Executive summary: overdue wages only when past-payday balance remains; ledger excess does not count as off-ledger pending.
- Per-pay-period presentation on founder and employee dashboards (Nov 27 paycheck = $447.93 period earnings, not $526.88 allocation bundle).
- Employee advance ledger (`20261202`): $300 rent advance Nov 30, 2026; founder settlement attestation; no wage double-count; $29.22 excess not employee debt.

## Post-deploy operator steps (founder-approved settlement)

1. Run migration `20261202_staff_employee_advances`.
2. **Do not** add new wage payments for $447.93 (Nov 27 period is satisfied via existing allocations on payments #4 and #5).
3. Record advance only: `DATABASE_URL=... npm run apply:tyler-rent-advance-2026-11-30`
4. `npm run verify:tyler-founder-settlement-dec-2026` and payroll verify bundle.
- Regression scripts for Tyler ms math and reconciliation plans.

## Production ledger (frozen)

Do not void, re-record, or SQL-update payments `1`, `4`, or `5` on staff user `3` as part of this release.

Unresolved **$29.22** remains on payment #5 only until separately classified.

## Pre-deploy checklist (next approved release)

1. `./scripts/prepare-isolated-payroll-release.sh` → review staged diff.
2. `npm run verify:wage-allocation-canonical-ms`
3. `npm run verify:canonical-payroll-tyler`
4. `npm run verify:tyler-november-reconciliation-plan`
5. `npm run verify:staff-wage-payments`
6. `npm run verify:staff-pay-period-calendar` (if touched)
7. `npm run build`
8. Deploy only after founder approval (not the reconciliation night).

## Rollback

Revert Vercel deployment to prior build. No migration in this slice.