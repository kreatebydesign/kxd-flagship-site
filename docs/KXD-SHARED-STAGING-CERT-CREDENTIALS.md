# Shared preview staging credentials (gitignored)

Sales Intelligence integration and Primal Agreement worktrees use one preview Neon target:

| Field | Value |
|--------|--------|
| Branch | `preview-kxd-os` (`br-small-fire-af71dl63`) |
| Endpoint | `ep-frosty-bonus-afx8tf8q` |

## File location

Repository root (all worktrees):

`.credentials/kxd-sales-staging-cert.env`

Template: `docs/KXD-SALES-STAGING-CERT-ENV.example`

## Obtain values

1. `unset VERCEL_TOKEN` then use an interactive Vercel login (`vercel whoami`).
2. If Preview env vars exist on the Vercel project, pull with `vercel env pull` and normalize to `ep-frosty-bonus` only.
3. If Preview env is empty on Vercel, copy the pooled URL from Neon console for branch `preview-kxd-os` (never production `main`).

## Validate

From any worktree:

```bash
npx tsx scripts/validate-staging-cert-env.ts
```

Loaders resolve `../../.credentials/kxd-sales-staging-cert.env` from integration worktrees automatically.

## Run Postgres certification

```bash
node --env-file="../../.credentials/kxd-sales-staging-cert.env" \
  --import ./scripts/shims/register-server-only.mjs --import tsx \
  scripts/verify-postgres-product-cert.ts
```

Stop local `:3001` isolated dev before running (avoids cert SQLite lock in chained checks).