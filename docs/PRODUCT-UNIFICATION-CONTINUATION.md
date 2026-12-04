# Product unification — continuation checkpoint

**Latest methodology:** Canonical product-aware shared primitives (`KxdPage`, `OperationsPageHero`, `OpsBriefing`) + bespoke screens under `components/admin/product/`. Page architectures in `lib/design-system/product-page-architectures.ts`.

## Matrix (regenerate: `npm run generate:product-route-coverage`)

After scalable primitive migration, expect **shell-only → 0** for operations zones; most applicable routes **composed-pending-visual** until Playwright + founder baseline review.

## Completed since `0b0e1425`

- **Workspace review (rejected → product):** `WorkspaceReviewProductScreen` — founder Sales composition; staff directory table; flagship/classic hub controls removed from product path; `loadWorkspaceReviewProfiles`
- **Staff Sales reconstruction:** `ProductStaffSalesWorkspace` mirrors founder `SalesProductExperience`; staff earnings product polish
- **QA discipline:** `storage/qa/product-staff-visual/` gitignored; approved baselines kept; regression includes staff-today hash check
- **Approved screens protected:** founder Today/Sales + staff Today baselines (`product-foundation-visual/2026-12-04T07-21-06-192Z`, `product-staff-today-approved/`)
- Staff visual **after** `2026-12-04T08-15-07-398Z` — BD/CDS 1440+390 inspected vs founder Sales; before shots in `product-staff-sales-before/`
- Product-aware `KxdPage`, `OperationsPageHero`, full `OpsBriefing` toolkit
- `components/os/product/compositions/` — `ProductWorkspacePage`, `ProductPageHeader`, `product-badge`
- Staff sales section `ProductStaffSalesSectionPage`
- Portal **product family** (`html.kxd-product-family-portal`) + `kxd-product-portal.css`
- Work engine defers nested `KxdShell` when product shell active
- Reconciled matrix with architecture column; marketing exclusions expanded (`/industries`, `/investment`, etc.)
- `verify:product-today-sales-baseline`

## Next executable tasks

1. Staff acceptance: inspect **CDS** sales, performance, earnings, meetings, **390** mobile nav drawer; refine inner section rows where `OpsListRow` still reads flat
2. Run full `capture:product-foundation-qa`; refresh review gallery
3. Add true pixel diff (pixelmatch) for Today/Sales chrome regions vs approved baseline
4. Product-compose remaining bespoke surfaces: `WorkPlanningClient` hero typography, proposal builder, client-command copy (remove term debt allowlist entries)
4. `(kxd-os)` admin login / launcher if still unmigrated
5. Mark routes **composed-verified** only after inspected screenshots per architecture family

## Verification

| Check | Status |
|-------|--------|
| `npx tsc --noEmit` | Run each checkpoint |
| `verify:commercial-workflow-e2e` | Pass |
| Privacy suites | Pass |
| Full capture | Re-run after work/portal samples |

**Not universal completion** until every applicable route is composed-verified with inspected visuals and Today/Sales baseline preserved.