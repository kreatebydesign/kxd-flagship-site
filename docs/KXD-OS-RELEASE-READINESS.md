# KXD OS Edition 1 — Release readiness

> Local certification on `feat/sales-intelligence-s1` (isolated SQLite dev on port **3001**; Postgres chain on Neon `preview-kxd-os`). Not production approval. No push, merge, or deploy performed.

## Final verdict: **PASS (local certification complete)**

`npm run verify:product-certification` (with staging Postgres env) completes with:

- **0** applicable-route desktop smoke failures, warnings, or skips (`187/187` pass)
- **0** `composed-pending-visual` rows in `docs/generated/product-route-coverage.json`
- **187** engineering-verified composed routes in `docs/generated/product-engineering-route-cert.json`
- Pixel regression pass on founder-approved Today / Sales / Staff Today baselines
- **Postgres staging certification** pass on authorized Neon branch `preview-kxd-os` (not production main)

Creative direction remains locked. Closure work is fixtures, cert harness, and documentation only.

**Still out of band:** authorized merge, production migration review, production deploy, and founder signature on routes outside `PRODUCT_VISUAL_VERIFIED` (engineering visual verification covers the remainder).

---

## Latest checkpoint

| Item | Value |
|------|--------|
| Branch | `feat/sales-intelligence-s1` |
| RC tag | `rc/kxd-os-sales-intelligence-s1-20261204` |
| Route smoke | `storage/qa/product-route-certification/latest-report.json` (`2026-12-04T20:30:07Z`) |
| Bundle artifact | `storage/qa/product-route-certification/cert-run.json` |
| Isolated dev | `http://localhost:3001`, `KXD_SALES_DEV_ISOLATED=1` |
| Fixture manifest | `/tmp/kxd-product-certification-manifest.json` |
| Neon staging | Project `kxd-flagship-db`, branch `preview-kxd-os` (existing; cert uses migrate + verifier chain only) |

---

## Route inventory (reconciled)

Source: `docs/generated/product-route-coverage.json`

| Metric | Count |
|--------|------:|
| `totalDiscovered` | 215 |
| `reconciled` | 215 |
| `excluded` | 28 |
| `applicablePages` | 187 |
| `unmigrated` | **0** |
| `composed-verified` | **187** |
| `composed-pending-visual` | **0** |
| `apiRouteHandlers` | 365 |

**Applicable-route desktop smoke (latest):**

| Metric | Count |
|--------|------:|
| `uniqueApplicableRoutes` | 187 |
| `desktopExecutions` | 187 |
| `pass` | **187** |
| `warn` | **0** |
| `fail` | **0** |
| `skipped` | **0** |

Architecture-family responsive samples remain in `docs/generated/product-architecture-visual-cert.json` (12 families).

---

## Visual certification

| Check | Result |
|-------|--------|
| `verify:product-today-sales-regression` | Pass |
| `verify:product-visual-regression-pixel` | Pass |
| `verify:product-applicable-routes` | Pass (`187/187`) |
| `generate:product-engineering-route-cert` | Pass (`187` templates) |
| Founder `PRODUCT_VISUAL_VERIFIED` | Today, Sales, Staff home, Staff Sales, Workspace Review, Clients portfolio |

---

## Functional, security, and Postgres

| Suite | Result |
|-------|--------|
| `npx tsc --noEmit` | Pass (in cert bundle) |
| `verify:commercial-workflow-e2e` | Pass (SQLite + staging chain) |
| `verify:staff-sales-financial-privacy` | Pass |
| `verify:portal-auth-boundaries` | Pass |
| `verify:staff-time-authorization` | Pass |
| `verify:postgres-product-cert` | **Pass** on `preview-kxd-os` |

**Staging Postgres (operator):**

```bash
# Example — use a dedicated env file; never commit credentials.
KXD_SERVER_ONLY_SHIM=1 node --import ./scripts/shims/register-server-only.mjs --import tsx \
  --env-file=/path/to/staging.env npm run verify:postgres-product-cert
```

Remote migrate uses `migrate:production` with `KXD_CONFIRM_PRODUCTION_MIGRATE=1` after branch verification. Refuses production main branch URL patterns.

**Cost:** No new paid services required for certification; uses existing Neon project/branch compute.

---

## How to re-run

```bash
KXD_SALES_DEV_ISOLATED=1 PORT=3001 PAYLOAD_SQLITE_PATH=file:./storage/qa/sales-intelligence-s1.sqlite npm run dev

KXD_SALES_DEV_ISOLATED=1 npm run verify:product-certification
# With Postgres: pass staging vars or --env-file into the shell before the bundle.
```