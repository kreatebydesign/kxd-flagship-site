# Restart handoff — kxd-os-primary

**Checkpoint:** 2026-12-04 (local, pre–Mac restart)  
**Resumed:** 2026-12-04 post unexpected shutdown — dev server restored; verify 11/11; see `docs/founder-review/PRIMAL-STRATEGIC-AGREEMENT-V4-FOUNDER-REVIEW-PACKAGE.md`  
**Local admin:** SQLite had zero `users` rows (Payload showed create-first-user). Provisioned `matt@kreatebydesign.com` via `scripts/ensure-local-founder-admin.ts`; credentials in Desktop review folder `LOCAL-ADMIN-CREDENTIALS.txt` (gitignored).  
**Safe to restart:** Yes (after this commit; no push performed)

## Workspace

| Item | Value |
|------|--------|
| Absolute path | `/Users/kxd/Desktop/!WORKSPACE/Kreate by Design/04-Website/kxd-os-primary` |
| Branch | `chore/payroll-release-20261201` |
| Latest commit | `16e668fc78423e276d86388ec51f4c767f3d6fa0` |
| Remote | `origin` → `github.com/kreatebydesign/kxd-flagship-site.git` (**not pushed**) |

## Development server

From the workspace root:

```bash
cd "/Users/kxd/Desktop/!WORKSPACE/Kreate by Design/04-Website/kxd-os-primary"
npm run dev
```

Default: Next.js dev on **http://localhost:3000** (`cross-env NODE_OPTIONS=--no-deprecation next dev`).

With Payload / strategic agreement seed (local SQLite):

```bash
npm run ensure:primal-strategic-local-client
npm run seed:primal-strategic-agreement
```

**Founder agreement review (local seed):**  
http://localhost:3000/admin/operations/client-command/1/commercial/strategic-agreement/1

## Local data preserved (not in Git)

| Asset | Location |
|--------|-----------|
| Primary Payload SQLite | `.payload/kxd.sqlite` (gitignored) |
| Env secrets | `.env.local` (gitignored) |
| QA PDF/screenshots (regenerable) | `storage/qa-screenshots/primal-strategic-agreement/` (not committed) |
| Git worktrees | `.worktrees/` (not committed) |

## Completed work (this checkpoint)

- **Primal Strategic Master Agreement v4.0** integrated from `docs/legal-sources/primal-strategic-agreement-v4.md`
- Premium admin review UI, PDF export, document hash, verified Stripe commercial fields (no Stripe mutations)
- `portalReviewEnabled: false`, `signingConfigured: false` (internal review only)
- Certification: `verify:primal-strategic-agreement` (11/11), `npm run build` pass
- Tyler reconciliation scripts excluded from TypeScript program via `tsconfig.json` (files preserved on disk)
- Unrelated WIP retained: executive-today, client-site-intelligence verifiers, operational scripts

**v4 document hash (client-facing):**  
`4f72888a97bc3ea85bd58574d4d0baf27cb8db75252b66893d68b26d58e56de8`

## Outstanding blockers

1. Counsel: complete bracketed legal terms; reconcile Schedule B second-period allocation and Driver Portal history.
2. Do **not** enable client portal or signing until founder authorizes (`portalReviewEnabled` / `signingConfigured`).
3. Production Neon: do **not** seed production without explicit approval.
4. `.worktrees/feat-sales-intelligence-s1` had been running `next dev` and certification scripts — stopped for restart; resume manually in that worktree if needed.
5. Pinned executive note (client id 1, note id 3) must not be duplicated in OS records.

## Next execution step

1. After reboot: `cd` to workspace path above → `npm run dev`
2. Log in to admin → open strategic agreement review URL
3. When legal text is final: update `docs/legal-sources/primal-strategic-agreement-v4.md` + `lib/strategic-master-agreement/primal-v4-content.ts` → `npm run seed:primal-strategic-agreement`

## Processes at checkpoint

- Main workspace: no active `next build` or root `next dev` detected before restart prep.
- Worktree sales-intelligence dev/cert processes: stopped (no matching PIDs at final check).
- No Git push, merge, deploy, or production DB changes performed.