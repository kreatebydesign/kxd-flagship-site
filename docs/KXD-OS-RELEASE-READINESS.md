# KXD OS Edition 1 — Release readiness

> Local certification on `feat/sales-intelligence-s1` (isolated SQLite, port **3001**). Not production approval.

## Final verdict: **CONDITIONAL PASS**

Automated certification (`npm run verify:product-certification`) completes with **zero applicable-route desktop smoke failures**, **zero pixel regression failures** on founder-approved screens, and **full portal/client/partner desktop coverage** under isolated fixtures. Creative direction remains locked; no new product features were introduced in this closure pass.

**`cert-run.json` reports `pass: false` only because Postgres staging certification is an external blocker (exit code 2).** All in-repo verification steps passed on the final run (`2026-12-04T11:31:47Z`).

**Conditions before an unconditional PASS:**

1. **Postgres production compatibility** on an authorized **non-production** staging branch (`KXD_SALES_STAGING_POSTGRES_CERTIFY=1` + `KXD_SALES_STAGING_DATABASE_URL`). Mandatory for payroll ledger, staff time, and commercial paths in production. Not optional.
2. **20** applicable routes still **skipped** (missing isolated fixtures or public tokens). Documented below; not fabricated as pass.
3. Founder **signature** approval remains limited to `PRODUCT_VISUAL_VERIFIED` routes. **Engineering** visual verification covers architecture-family samples (`docs/generated/product-architecture-visual-cert.json`).
4. Authorized merge, migration review, and production deploy remain **out of band**.

---

## Latest checkpoint

| Item | Value |
|------|--------|
| Branch | `feat/sales-intelligence-s1` |
| Commit (cert anchor) | `46dac028` (closure changes certified on working tree; commit when merging) |
| Bundle artifact | `storage/qa/product-route-certification/cert-run.json` |
| Route smoke artifact | `storage/qa/product-route-certification/latest-report.json` |
| Isolated dev | `http://localhost:3001`, `KXD_SALES_DEV_ISOLATED=1` |
| Fixture manifest | `/tmp/kxd-product-certification-manifest.json` (`npm run ensure:product-certification-fixtures`) |
| Approved baselines | `storage/qa/product-foundation-visual/2026-12-04T07-21-06-192Z/`, `storage/qa/product-staff-today-approved/` |
| Architecture shots | `storage/qa/product-route-certification/2026-12-04T11-21-31-693Z/` |

---

## Route inventory (reconciled)

Source: `docs/generated/product-route-coverage.json` (final pass in cert bundle)

| Metric | Count |
|--------|------:|
| `totalDiscovered` | 215 |
| `reconciled` | 215 |
| `excluded` | 28 |
| `applicablePages` | 187 |
| `unmigrated` | **0** |
| `composed-verified` | 126 |
| `composed-pending-visual` | 61 |
| `apiRouteHandlers` | 365 |

**Unique vs executed:** Desktop smoke executes **187 unique applicable page templates** once each (role chosen per route). Architecture responsive captures add **11 families × 4 viewports** (sample executions, not unique route count).

**Applicable-route desktop smoke (latest):**

| Metric | Count |
|--------|------:|
| `uniqueApplicableRoutes` | 187 |
| `desktopExecutions` | 187 |
| `pass` | 166 |
| `warn` | 1 |
| `fail` | **0** |
| `skipped` | 20 |
| `unresolvedFixture` | 20 |

**Remaining skips (honest):** dynamic segments without cert fixtures, for example `[publicToken]`, `[workId]`, `[provider]`, `[eventKey]`, `playbooks/runs/[id]` without run row, `contracts/[id]` / `conversion/[id]` without lifecycle rows, `staff/documents/[documentId]`, `portal/inventory/[id]` without vehicle row, and training slug pairs.

---

## Visual certification

| Check | Result |
|-------|--------|
| `verify:product-today-sales-regression` | Pass |
| `verify:product-visual-regression-pixel` | Pass (approved Today, Sales, Staff Today chrome) |
| `verify:product-applicable-routes` | Pass (`fail: 0`); portal public, client, and partner roles |
| Client portfolio empty + populated | Engineering capture: `storage/qa/product-client-portfolio-cert/` |
| Architecture-family engineering samples | 11 families in `product-architecture-visual-cert.json` |
| Founder visual verified (`PRODUCT_VISUAL_VERIFIED`) | Today, Sales, Staff home, Staff Sales, Workspace Review, **Clients portfolio** |

**Engineering vs founder:** Architecture samples and desktop smoke prove product/portal family probes and HTTP boundaries. They do **not** replace founder sign-off on bespoke composed screens outside the verified registry.

**Open visual note:** `/admin/operations/playbooks` returned one **warn** (transient DOM during probe). No smoke failure.

---

## Functional and security certification

| Suite | Result |
|-------|--------|
| `npx tsc --noEmit` | Pass |
| `verify:product-design-guardrails` | Pass |
| `verify:runtime-contract` | Pass |
| `verify:commercial-workflow-e2e` | Pass (isolated SQLite chain) |
| `verify:staff-sales-financial-privacy` | Pass |
| `verify:portal-auth-boundaries` | Pass |
| `verify:staff-time-authorization` | Pass |
| `verify:postgres-product-cert` | **External blocker** (staging URL not configured) |

---

## Postgres production compatibility (mandatory)

Staging certification is **not** satisfied by SQLite success.

**Prerequisite (operator):**

```bash
export KXD_SALES_STAGING_POSTGRES_CERTIFY=1
export KXD_SALES_STAGING_DATABASE_URL='postgresql://…'  # dedicated Neon staging branch — never production main
```

Then re-run `npm run verify:postgres-product-cert` (or full `verify:product-certification`).

**Chain when configured:** `migrate:local` → commercial workflow E2E → staff financial privacy → staff time authorization → portal auth boundaries (against staging URL).

**Refusal:** Script exits if URL matches production main branch pattern.

---

## Environment and migration requirements

| Requirement | Notes |
|---------------|--------|
| `KXD_SALES_DEV_ISOLATED=1` | Required for local certification and fixture seeds |
| `PORT=3001` | Isolated dev default for cert scripts |
| `PAYLOAD_SQLITE_PATH` | `file:./storage/qa/sales-intelligence-s1.sqlite` for isolated cert DB |
| Staging Postgres | Separate branch; migrations through `npm run migrate:local` before promote |
| Production | Review migration queue including `migrations/20261203_sales_intelligence_s2_s3_radar.ts` and dependencies |

---

## Deployment sequence (controlled release)

1. Commit and merge `feat/sales-intelligence-s1` when authorized (after Postgres staging cert green).
2. Apply migrations on staging Postgres; run `verify:postgres-product-cert` to green.
3. Vercel preview deploy from merge commit; smoke tests below.
4. Production promote during agreed migration window; monitor runtime errors and payroll reads.
5. Keep product experience flags/cookies rollback path available.

**Not in scope for this cert run:** production deploy, push, merge, production DB writes, paid services, employee activation, live calendar, payroll connector activation, or customer communications.

---

## Production smoke tests (after promote)

- Founder login: `/admin/operations/today`, `/admin/sales` (approved chrome).
- Staff BDS login: `/admin/operations/staff` (no founder revenue columns on staff sales).
- Portal client: login → `/portal` workspace home (session scoped).
- Portal partner: partner login → `/portal/partner` (no client CES leakage).
- Commercial: open existing proposal and client command for a real client (no cert fixtures).
- Payroll/time (Postgres only): staff my-time/pay loads without cross-employee compensation leakage.

---

## Rollback procedure

1. Vercel: redeploy previous production deployment alias.
2. Git: revert merge commit or release tag (no force-push to main without explicit approval).
3. Database: migration rollback only per reviewed DBA/founder plan (not automated here).
4. Product experience: revert via `lib/design-system/product-experience-active.ts` and flagship cookie paths.

---

## Review gallery

```bash
npm run generate:product-review-gallery
open storage/qa/product-review-gallery/index.html
```

Routine generated screenshots remain gitignored under `storage/qa/`.

---

## Mandatory local command

```bash
KXD_SALES_DEV_ISOLATED=1 npm run verify:product-certification
```

Expect `pass: false` in `cert-run.json` until Postgres staging variables are set. Interpret **hard fail** only when a step exits non-zero and is not listed under `externalBlockers`.