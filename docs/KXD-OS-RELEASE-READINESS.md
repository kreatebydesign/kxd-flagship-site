# KXD OS Edition 1 — Release readiness

> Local certification on `feat/sales-intelligence-s1` (isolated SQLite, port 3001). Not production approval.

## Final verdict: **CONDITIONAL PASS**

Mandatory automated certification (`npm run verify:product-certification`) completes with **zero desktop smoke failures** after SQLite payroll guards and navigation retry fixes. Founder Today, Founder Sales, and Staff Today pass approved-screen pixel chrome regression. Commercial workflow, sales intelligence privacy, staff sales financial privacy, portal auth boundaries, and staff time authorization pass.

**Conditions before a full PASS:**

1. Founder spot-check of **184** `composed-pending-visual` routes (automated smoke does not replace per-route visual sign-off).
2. **47** applicable routes skipped in desktop smoke (portal + auth zones need dedicated fixtures/credentials).
3. **10** desktop smoke warnings (mostly HTTP 404 on dynamic fixture IDs in isolated SQLite; acceptable for cert, not for production URLs).
4. Production Postgres payroll paths not certified in this run (`KXD_SALES_STAGING_POSTGRES_CERTIFY` optional path documented in commercial E2E).
5. Authorized merge, migration review, and production deploy remain **out of band**.

Do **not** treat `cert-run.json` `pass: true` as universal visual completion.

---

## Latest checkpoint

| Item | Value |
|------|--------|
| Branch | `feat/sales-intelligence-s1` |
| Commit (cert anchor) | See `storage/qa/product-route-certification/cert-run.json` → `commit` after local commit |
| Isolated dev | `http://localhost:3001`, `KXD_SALES_DEV_ISOLATED=1` |
| Approved baselines | `storage/qa/product-foundation-visual/2026-12-04T07-21-06-192Z/`, `storage/qa/product-staff-today-approved/` |

---

## Route inventory (reconciled)

Source: `npm run generate:product-route-coverage` → `docs/generated/product-route-coverage.json`

| Metric | Count |
|--------|------:|
| `totalDiscovered` | 215 |
| `reconciled` | 215 |
| `excluded` | 28 |
| `applicablePages` | 187 |
| `unmigrated` | **0** |
| `composed-verified` | 5+ (registry-driven; regenerate matrix) |
| `composed-pending-visual` | remainder of applicable |
| `apiRouteHandlers` | 365 |

**Reconciliation notes**

- Nine former marketing routes (`/os`, `/platforms`, `/pricing`, `/privacy-policy`, `/terms-and-conditions`, `/start-project`, `/website-audit`, `/website-audit/results/[id]`, `/primal-leadership-progress-print`) are **`excluded`** (`public-marketing`), not unmigrated.
- Arithmetic: `215 = 28 excluded + 187 applicable` (every discovered `page.tsx` has exactly one classification).

---

## Visual certification

| Check | Result |
|-------|--------|
| `verify:product-today-sales-regression` | Pass (hash diff expected on dynamic data) |
| `verify:product-visual-regression-pixel` | Pass (Today ~0.97%, Sales ~0.80%, Staff Today 0.00% chrome) |
| `verify:product-applicable-routes` | Pass desktop smoke (`fail: 0`); 11 architecture families × 4 viewports captured |
| Workspace Review @ 1440 (founder shell) | Inspected (`storage/qa/product-staff-visual/…/workspace-review__laptop-1440.png`) |
| Architecture samples | `storage/qa/product-route-certification/<timestamp>/` |

**Inspected architecture samples (representative):** signature-screen (Today), record-directory (Clients portfolio). Clients empty portfolio shows a heavy table placeholder; spot-check with seeded data before production.

**Not done:** Per-route manual inspection of all 159 resolved desktop routes; full portal/client/referral responsive matrix.

---

## Functional and security certification

| Suite | Result |
|-------|--------|
| `npx tsc --noEmit` | Pass |
| `verify:product-design-guardrails` | Pass |
| `verify:runtime-contract` | Pass (106 checks) |
| `verify:commercial-workflow-e2e` | Pass (isolated SQLite operational chain) |
| `verify:staff-sales-financial-privacy` | Pass |
| `verify:portal-auth-boundaries` | Pass |
| `verify:staff-time-authorization` | Pass |
| Bundle | `storage/qa/product-route-certification/cert-run.json` |

Staff financial privacy: staff sales surfaces omit founder revenue columns (automated verifier). Payroll detail on SQLite degrades without exposing other employees' compensation.

---

## Remaining defects / risks

| ID | Severity | Description |
|----|----------|-------------|
| VIS-MASS | P2 | 184 routes `composed-pending-visual`; smoke-only until founder visual pass |
| PORTAL-SKIP | P2 | 47 routes skipped (portal/auth); need fixture credentials in cert script |
| FIXTURE-404 | P3 | 10 warns: `/audits/1`, `/proposals/1`, etc. missing in isolated DB |
| CLIENTS-EMPTY-UI | P3 | Portfolio empty state may render dark table block; verify with real client rows |
| PAYROLL-PG | P2 | Full pay period / ledger behavior requires Postgres staging cert |

---

## External blockers

- Founder authorized production promotion (Vercel).
- Production `DATABASE_URI` migration window (`migrations/20261203_sales_intelligence_s2_s3_radar.ts` and prior queue reviewed).
- Live calendar, payroll connectors, Stripe production keys, employee activation, and customer comms **not** executed here.

---

## Rollback

- Redeploy previous Vercel production deployment.
- Revert release tag; no force-push without explicit approval.
- Product experience: `lib/design-system/product-experience-active.ts` and flagship cookie rollback paths.

---

## Review gallery

Regenerate: `npm run generate:product-review-gallery`  
Open: `storage/qa/product-review-gallery/index.html`

---

## Mandatory local command

```bash
KXD_SALES_DEV_ISOLATED=1 npm run verify:product-certification
```