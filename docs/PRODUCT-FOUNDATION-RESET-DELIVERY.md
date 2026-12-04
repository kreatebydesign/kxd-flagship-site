# Product foundation reset — founder delivery

Recoverable checkpoint before reset: git tag `pre-product-reset-20261203` (commit at `f88d9d76` lineage).

## Working URLs (isolated dev, port 3001)

| Surface | URL |
|--------|-----|
| Today | http://localhost:3001/admin/operations/today |
| Sales | http://localhost:3001/admin/sales |

Start: `npm run dev:isolated-sales` in this worktree (`feat/sales-intelligence-s1`).

Login: `/tmp/kxd-sales-intelligence-dev-credentials.json` (founder user).

## Visual foundation (scoped)

- **Experience gate:** `lib/design-system/product-experience-active.ts` — active when `KXD_SALES_DEV_ISOLATED=1` (opt-out: `KXD_PRODUCT_EXPERIENCE_OFF=1` or cookie `kxd_product_classic`).
- **Tokens + shell:** `design-system/os/product/` — light canvas `#f3f2ee`, KXD gold accent, editorial display typography, left rail shell.
- **Shell component:** `components/os/product/KxdProductAppShell.tsx`
- **Representative screens:** `components/admin/product/FounderTodayProductScreen.tsx`, `FounderSalesProductScreen.tsx`

Only Today and Sales routes render the new screens. Other routes keep prior chrome until the foundation is approved.

## Screenshots

Captured with `npm run capture:product-foundation-qa` (Playwright, viewports 390 / 768 / 1440 / 1920):

`storage/qa/product-foundation-visual/2026-12-04T07-09-35-831Z/` (signature art direction pass — latest local capture)

Re-capture after visual tweaks: same script with dev server on 3001.

## Functional verification (this session)

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | Pass |
| `verify:flagship-runtime-default` (product class on isolated) | Pass |
| `verify:commercial-workflow-e2e` | Pass |

## Data / copy hygiene

- Discover queue hides operational cert fixture **Cert Radar Biz** (`lib/sales-intelligence/radar/intake.ts`).
- Sales product table strips `[DEV]` / `[QA]` prefixes from company names for display only.

## Known limitations (honest)

- Mobile rail is hidden; **Menu** control is not wired yet (navigation on small screens is incomplete).
- Discover, Prospects, Meetings, Team, compensation, and remaining routes are **not** redesigned.
- Seed opportunities still use dev-stage labels internally; product Sales aligns KPI **Needs you now** with `data.attention` (not inflated section counts).
- Empty stat cells use em dash (—), not zero, when data is absent.
- Visual quality is for founder review; not claimed as final art direction.

## Product language

User-facing shells use Today, Sales, Discover, Prospects, Insights. No Command / Command Center wording on these foundation surfaces.