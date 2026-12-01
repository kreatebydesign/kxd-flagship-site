# Payroll isolated release (2026-12-01)

Founder-approved direction. Feature freeze for this slice.

## Operator sequence (no Tyler payments in this run)

1. Neon: confirm branch backup / snapshot on `main` before migration.
2. Local: `./scripts/prepare-isolated-payroll-release.sh` → review `git diff --cached`.
3. Commit isolated payroll slice only (message supplied in release report).
4. `npm run migrate:production` (adds partial allocations + excess columns; drops per-shift unique indexes).
5. Deploy application build to Vercel production.
6. Post-deploy smoke: Today payroll card, Staff Oversight payroll, period review load, payment preview.
7. **Separate founder session:** record Nov 21 / Nov 30 payments when ready (not part of technical release).

## Rollback

1. Revert Vercel deployment to prior production build.
2. Run migration `down` for `20261201_staff_wage_partial_allocations` **only if** no partial allocations or rounding lines were written.
3. If payments were recorded with new schema, do not run migration down; fix forward.

## Compatibility

- Pre-migration app: wage recording works without `allocated_cents` columns (legacy insert path).
- Post-migration app required for partial allocations and unresolved excess.
- Existing payment id `107467` and allocations unchanged by migration `up`.