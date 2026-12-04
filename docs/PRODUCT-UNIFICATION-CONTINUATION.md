# Product unification — session continuation checkpoint

Base commit after this session: (see `git log -1` on `feat/sales-intelligence-s1`).

## Completed this session (batches C + D partial, inventory + I partial)

- Reconciled coverage matrix: 215 pages + 365 API handlers; statuses `composed-verified`, `composed-pending-visual`, `shell-only`, `unmigrated`, `excluded`.
- Shared primitives: `kxd-product-components.css`.
- **Commercial composed:** Discover, Prospects (`/admin/sales/leads`), Proposals list, founder meeting prep (`/admin/sales/meeting-prep/[leadId]`).
- **Staff (batch D):** `ProductStaffSalesScreen`; flagship staff sales suppressed when product active; staff sales layout without Flagship bootstrap chrome.
- **Connect:** product staff shell via `AdminProductDocumentLayout`.
- Playwright capture expanded (Today, Sales, Discover, Leads, Proposals, Staff sales) → latest under `storage/qa/product-foundation-visual/`.

## Verification run

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | Pass (after staff metrics fix) |
| `verify:product-design-guardrails` | Pass |
| `verify:commercial-workflow-e2e` | Pass |
| `verify:sales-intelligence-s1-privacy` | Pass |
| `verify:staff-sales-financial-privacy` | Pass |
| `capture:product-foundation-qa` | Pass — 24 screenshots, all probes `product: true`, canvas `#f6f6f4` |
| Full 215-route Playwright | **Not done** |
| Today/Sales pixel regression vs `d187e100` shots | **Manual compare not automated** |

## Next executable tasks (priority order)

1. **Commercial (C remainder):** `proposals/[id]`, `proposals/new`, `meeting-prep/.../cheat-sheet`, `activities`, `forecast`, `lifecycle`, `partners`, staff sales sub-routes (follow-ups, meetings, performance, earnings, `[leadId]` detail).
2. **Founder ops (E):** Replace `OperationsShell` inner legacy with composed screens starting with Clients, Work, Settings, Integrations, Finance.
3. **Portal/auth (F):** `/portal/login` + client/partner layouts — product-family tokens without OS rail.
4. **G:** Overlays copy pass (notifications/activity), loading/empty/error states under `kxd-product-*`.
5. **H:** Shrink bridge CSS as routes leave `shell-only`; shrink term-debt allowlist in `verify-product-design-guardrails.ts`.
6. **I:** Expand capture script to portal/auth/finance; add automated Today/Sales diff against approved folder.

## Honest completion state

Universal unification is **not complete**. ~123 shell-only and ~71 unmigrated applicable pages remain.