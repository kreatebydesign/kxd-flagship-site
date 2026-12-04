# Product unification — continuation checkpoint

**Latest methodology:** Canonical product-aware shared primitives (`KxdPage`, `OperationsPageHero`, `OpsBriefing`) + bespoke screens under `components/admin/product/`. Page architectures in `lib/design-system/product-page-architectures.ts`.

## Matrix (regenerate: `npm run generate:product-route-coverage`)

After scalable primitive migration, expect **shell-only → 0** for operations zones; most applicable routes **composed-pending-visual** until Playwright + founder baseline review.

## Completed since `0b0e1425`

- Product-aware `KxdPage`, `OperationsPageHero`, full `OpsBriefing` toolkit
- `components/os/product/compositions/` — `ProductWorkspacePage`, `ProductPageHeader`, `product-badge`
- Staff sales section `ProductStaffSalesSectionPage`
- Portal **product family** (`html.kxd-product-family-portal`) + `kxd-product-portal.css`
- Work engine defers nested `KxdShell` when product shell active
- Reconciled matrix with architecture column; marketing exclusions expanded (`/industries`, `/investment`, etc.)
- `verify:product-today-sales-baseline`

## Next executable tasks

1. Run full `capture:product-foundation-qa` after work fix; add portal login + opportunity `?focus=` captures
2. Pixel-diff Today/Sales against `storage/qa/product-foundation-visual/2026-12-04T07-21-06-192Z/`
3. Product-compose remaining bespoke surfaces: `WorkPlanningClient` hero typography, proposal builder, client-command copy (remove term debt allowlist entries)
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