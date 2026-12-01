# Isolated payroll + advance release (2026-12-01)

**STOP:** Await founder approval before migration, production data scripts, or Vercel deploy.

## What ships

- Pay period presentation (per official payday; no `$526.88` paycheck bundle in UI)
- Canonical ms wage allocation resolution
- **Employee advances** (`20261202`) — any staff, idempotent by reference
- **Cash disbursements** (`20261203`) — records off-platform cash without wage double-count
- Founder APIs: issue advance, record repayment (`admin.payroll.review`)
- Employee view: advance balance + repayment history + cash history (read-only)

## Local QA (run before staging commit)

```bash
npm run verify:tyler-pay-period-presentation
npm run verify:tyler-founder-settlement-dec-2026
npm run verify:staff-employee-advances
npm run verify:wage-allocation-canonical-ms
npm run verify:canonical-payroll-tyler
npm run verify:tyler-november-reconciliation-plan
npm run verify:staff-wage-payments
npx tsc --noEmit
npm run build
```

## Production sequence (after approval only)

1. Neon backup / snapshot.
2. `./scripts/prepare-isolated-payroll-release.sh` → review `git diff --cached`.
3. Commit + push isolated slice.
4. `npm run migrate:production` → `20261201`, `20261202`, `20261203`.
5. Deploy Vercel production build.
6. **Do not** void or re-record wage payments #1, #4, #5 or change allocations.
7. One idempotent data script (Tyler historical cash + advance):

```bash
KXD_SERVER_ONLY_SHIM=1 DATABASE_URL='...' npm run apply:tyler-historical-cash-dec-2026
```

This records:

- `$447.93` payroll settlement **cash** row (wages stay in existing allocations)
- `$300.00` rent advance row

8. Smoke: Staff Oversight payroll, My Time & Pay (Tyler), issue/repay advance on second employee if applicable.

## Rollback

- Revert Vercel deployment first.
- Migration down only if no production advance/cash rows rely on new tables (otherwise fix forward).