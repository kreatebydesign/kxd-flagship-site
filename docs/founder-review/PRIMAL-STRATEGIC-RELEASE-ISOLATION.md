# Primal strategic agreement — release isolation

**Active publication:** v5.7 (`docs/legal-sources/primal-strategic-agreement-v5.7.md`). v5.6 archived; do not reuse hash `b251a552…`.

**Purpose:** Ship agreement + signing work separately from `chore/payroll-release-20261201`.

## Recommended branch

```bash
git checkout -b chore/primal-strategic-agreement-v5.6-execution
```

Cherry-pick or copy only paths under:

- `lib/strategic-master-agreement/**`
- `components/strategic-agreement/**`
- `app/agreement/**`
- `app/api/admin/operations/strategic-agreement/**`
- `app/api/agreement/sign/**`
- `docs/legal-sources/primal-strategic-agreement-v5.*.md`
- `docs/founder-review/PRIMAL-*`
- `scripts/sync-primal-v5*.ts`, `scripts/verify-primal-strategic-agreement-v5.ts`, `scripts/export-primal-strategic-agreement-v5-pdf.ts`, `scripts/verify-strategic-agreement-signing-flow.ts`

## Production dependencies

- `STRATEGIC_SIGNING_TOKEN` / app URL (`NEXT_PUBLIC_APP_URL`)
- Payload `contracts` collection (`lifecyclePackage` JSON)
- No new Stripe env vars
- Email delivery not wired for live JB invitations (manual signing URL copy until authorized)

## Do not merge with payroll

Keep payroll wage scripts, staff advances, and unrelated `package.json` script changes on the payroll branch until independently reviewed.