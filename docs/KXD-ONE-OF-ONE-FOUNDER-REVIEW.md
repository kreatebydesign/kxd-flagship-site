# KXD One of one — founder review (engineering batch A)

**Branch:** `feat/sales-intelligence-s1`  
**Checkpoint:** pending local commit after this batch (parent `21fbd47d`)  
**Visual approval:** not claimed — ready for your browser pass  

## Root causes of legacy / inconsistent experience

Prior automated certification treated **optional preview** as success. The product architecture made Flagship **opt-in**, so a normal founder session showed Classic surfaces.

| Cause | Effect |
|-------|--------|
| Flagship gated on `kxd_flagship_preview=1` cookie | Cream/white Classic tokens on Today, Sales, staff without manual toggle |
| `KXD_SALES_DEV_ISOLATED=1` enabled **Signature V2** when cookie set, else **Classic pipeline + mode bar** | Sales bounced between experiments, not one KXD shell |
| Signature V1/V2 CSS loaded on `/admin/sales` | Competing themes with Flagship + founder-hybrid |
| Separate `<html>` documents for `/admin/operations` vs `/admin/sales` | Preview state had to be re-established per module |
| Staff Flagship UI behind same cookie gate | Cathy/Tyler saw Classic staff sales until preview enabled |
| Review hub required preview activation + exposed Signature URL switches | Confusing “certification” vs what you actually saw |
| Partial route list for “supported” Flagship paths | Unsupported-route banner while navigation promised certification |
| ops pages (`kxd-os-page--ops`) default light surfaces without `html.kxd-flagship-experience` | Discover/leads looked like legacy admin |

**Not the root cause:** missing builds or absent CSS files — styles were present but **inactive** on default paths.

## Architectural fixes (this batch)

1. **`isFlagshipExperienceActive()`** — isolated dev defaults Flagship **on**; classic is opt-in via “Compare classic surfaces” in Workspace Review.
2. **SSR `class="kxd-flagship-experience"`** on operations and sales `<html>` when active.
3. **Sales page** — removed auto Signature V2 on cookie; pipeline is default; Signature only if `KXD_FLAGSHIP_ALLOW_SIGNATURE=1` and explicit query (engineering escape hatch).
4. **Removed Signature experiment CSS** from sales layout.
5. **Workspace Review** at `/admin/operations/staff/oversight/workspace-review` — single entry; legacy `sales-review` redirects.
6. **Product language** — Discover, Prospects, Workspace Review; standards in `docs/KXD-OS-PRODUCT-LANGUAGE.md`, `design-system/os/KXD-PRODUCT-STANDARD.md`.

## One URL to start

http://localhost:3001/admin/operations/staff/oversight/workspace-review  

(`KXD_SALES_DEV_ISOLATED=1`, `PORT=3001`)

## Direct review links

| Role | Link |
|------|------|
| Workspace Review | http://localhost:3001/admin/operations/staff/oversight/workspace-review |
| Founder Today | http://localhost:3001/admin/operations/today |
| Sales | http://localhost:3001/admin/sales |
| Discover | http://localhost:3001/admin/sales/discover |
| Prospects | http://localhost:3001/admin/sales/leads |
| Cathy (dev login) | http://localhost:3001/admin/operations/staff/sales |
| Tyler (dev login) | http://localhost:3001/admin/operations/staff/sales |
| Components | http://localhost:3001/admin/operations/design-system/flagship-review |

Use `npm run print:sales-intelligence-local-login` for dev credentials.

## Route inventory

Run `npm run generate:admin-route-inventory` → `docs/generated/admin-route-inventory.json`

## Route verification matrix (sales-critical)

| Surface | Status | Notes |
|---------|--------|-------|
| Workspace Review | **Needs review** | Default Flagship; your visual pass |
| Today | **Needs review** | Founder hybrid + Flagship tokens; density/hierarchy |
| Sales overview | **Needs review** | Pipeline under Flagship; not redesigned as new overview |
| Discover | **Needs review** | Copy refined; layout still ops table |
| Prospects | **Needs review** | Classic leads UI under Flagship chrome |
| Meeting prep | **Needs review** | Brief logic certified earlier; presentation pass |
| Cathy staff workspace | **Needs review** | Flagship default without cookie |
| Tyler staff workspace | **Needs review** | Same |
| Team / compensation | **Needs review** | Not in this batch |
| Postgres production | **Blocked** | Staging branch not authorized |

## Regression (run after server picks up changes)

Restart dev with isolated env so layouts receive `KXD_SALES_DEV_ISOLATED=1`:

```bash
KXD_SALES_DEV_ISOLATED=1 PORT=3001 npm run dev
```

```bash
npm run verify:commercial-workflow-e2e   # PASS (this batch)
npm run verify:flagship-runtime-default    # requires fresh dev login + seeded creds file
npm run verify:flagship-responsive-qa
```

`verify:flagship-runtime-default` asserts Flagship `html` class and canvas token **without** `kxd_flagship_preview` cookie after login.

## Remaining work (honest)

- Sales **Overview** sub-nav and refined commercial layout (Batch C).
- Prospects/Discover **visual** upgrade beyond token inheritance.
- Compensation presented inside shared Team experience (Batch E).
- Full platform route adoption per `docs/FLAGSHIP-PLATFORM-ADOPTION-MATRIX.md`.
- Postgres staging migration and live calendar (unchanged release gates).

## Decisions made without explicit guidance

- Isolated dev **defaults Flagship on**; production unchanged until release.
- Signature V1/V2 **removed from default isolated path** (escape hatch env only).
- Canonical review URL renamed to **Workspace Review** (legacy path redirects).

## Production release

Unchanged: no deploy, no production DB, no live calendar, no compensation activation without separate approval.