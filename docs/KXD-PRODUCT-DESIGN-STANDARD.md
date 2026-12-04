# KXD OS product design standard

Permanent visual and interaction mandate for KXD OS Edition 1.

**Approved checkpoint:** git tag `kxd-signature-design-approved-20261203` → commit `d187e100` on branch `feat/sales-intelligence-s1`.

**Reference surfaces (do not redesign):**

- Today — `/admin/operations/today` — `components/admin/product/FounderTodayProductScreen.tsx`
- Sales — `/admin/sales` — `components/admin/product/SalesProductExperience.tsx`

**Approved screenshots:** `storage/qa/product-foundation-visual/2026-12-04T07-21-06-192Z/`

Implementation is the source of truth. Do not substitute a new interpretation of premium design.

---

## 1. Activation

| Mechanism | Behavior |
|-----------|----------|
| `KXD_SALES_DEV_ISOLATED=1` | Enables flagship dev preview gate; product experience on by default |
| `KXD_PRODUCT_EXPERIENCE_OFF=1` | Disables signature product (legacy chrome) |
| Cookie `kxd_product_classic=1` | User opt-out to legacy chrome |
| `html.kxd-product-experience` | CSS scope for all signature tokens and components |

Resolver: `lib/design-system/product-experience-active.ts` (`resolveStudioExperienceHtmlClass` prefers product over Flagship dark).

---

## 2. Canonical design system location

```
design-system/os/product/
  kxd-product-tokens.css      — semantic palette, type, space
  kxd-product-layout.css      — page grid, content width
  kxd-product-shell.css       — rail, topbar, brand, nav
  kxd-product-screens.css     — Today, Sales, tables, metrics
  kxd-product-legacy-bridge.css — legacy kxd-os primitives under product
  kxd-product-overlays.css    — notifications, activity, command palette
  index.css                   — entry (imported from admin layouts)
```

**Shell components:**

- `components/os/product/KxdProductAppShell.tsx` — founder navigation
- `components/os/product/KxdProductStaffAppShell.tsx` — staff navigation (capabilities-driven)
- `components/os/product/KxdProductWorkspaceHost.tsx` — Search, Create, Activity
- `components/os/product/KxdProductHeaderActions.tsx` — header actions + notifications entry
- `components/os/product/AdminProductDocumentLayout.tsx` — standalone `html`/`body` + shell selection
- `components/os/product/ProductShellContext.tsx` — suppress duplicate legacy chrome in `OperationsShell`

---

## 3. Color

| Token | Value | Use |
|-------|-------|-----|
| Canvas | `#F6F6F4` | App background |
| Surface | `#FFFFFF` | Cards, rail, panels |
| Surface secondary | `#F0F0EE` | Subtle fills |
| Text primary | `#18191B` | Headings, primary labels |
| Text secondary | `#62666D` | Body, supporting copy |
| Text muted | `#777B82` | Meta, captions |
| Border subtle | `#E5E6E3` | Hairlines |
| Border strong | `#D5D7D4` | Control borders |
| Gold | `#C2AA72` | Brand accent, active nav indicator |
| Gold text | `#7A6640` | Gold on light |
| Action | `#18191B` | Primary buttons |

No competing dark flagship theme on product surfaces when `kxd-product-experience` is active.

---

## 4. Typography

- **Page titles:** UI sans stack (`--kxd-product-font-ui`), large clamp scale (`--kxd-product-text-page-title`). Not display serif on operational dashboards.
- **Section titles:** `--kxd-product-text-section` (1.125rem), weight 600 — class `kxd-product-section-title`
- **Body:** 0.9375rem, comfortable leading — `--kxd-product-leading-body`
- **Nav:** 0.875rem — rail links `kxd-product-nav__link`
- **Tables:** 0.875rem — `kxd-product-opp-table`
- **Meta / captions:** 0.8125rem / 0.75rem

Display serif (`--kxd-product-font-display`) reserved for rare editorial moments, not default admin density.

---

## 5. Spacing and layout

- Spatial scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64 px (CSS variables `--kxd-product-space-*`)
- Content max width: `--kxd-product-content-max` (95rem)
- Gutters: `clamp(1.25rem, 2.5vw, 3rem)`
- Rail width: 15.5rem; header height: 4.25rem
- Control height: 2.5rem; radius: 10px (`--kxd-product-radius-control`)

Page wrapper: `kxd-product-page` with `kxd-product-page__header`, `kxd-product-page__title`, `kxd-product-page__lede`.

---

## 6. Brand assets

- Logo: `/migrated-assets/brand/kxd-logo-transparent.png` in rail (`kxd-product-brand`)
- Wordmark: **Kreate** + **KXD OS** stacked in rail
- Gold accent for active navigation and focus states only; avoid decorative overuse

---

## 7. Navigation and shell

**Founder rail:** `FOUNDER_PRIMARY_NAV` from `lib/admin/founder-hybrid/nav.ts` — Today, Work, Clients, Sales, etc.

**Staff rail:** Built from capabilities in `KxdProductStaffAppShell` (not employee-specific hardcoding).

**Top bar:** Menu (mobile), contextual date optional, Search / Create / Activity / notifications via `KxdProductHeaderActions`.

**Mobile:** Rail drawer, backdrop, body scroll lock, Escape closes, focus moves to first nav link.

**Settings / Integrations:** Footer links on founder rail.

Active state resolver: `lib/design-system/resolve-product-nav-active.ts`.

---

## 8. Component patterns (implemented)

| Pattern | Classes / location |
|---------|-------------------|
| Metric grid | `kxd-product-metrics`, `kxd-product-metric` |
| Attention list | `kxd-product-attention-list` |
| Sales subnav | `kxd-product-sales__subnav` |
| Opportunity table | `kxd-product-opp-table` |
| Empty state | `kxd-product-empty` |
| Buttons | `kxd-product-btn`, variants `--ghost`, `--primary` |
| Sales page shell | `ProductSalesPageShell`, commercial sub-routes |
| Opportunity detail | `?focus=` slide-over — `ProductOpportunityPanel` + `OpportunityCard` `variant="product-detail"` |

Shared primitives should be extended in `design-system/os/product/` and `components/os/product/` before one-off page CSS.

---

## 9. Interaction and workspace

- **Command palette**, **Quick create**, **Activity center**: existing executive workspace hosts inside `KxdProductWorkspaceHost`
- Overlays restyled under product via `kxd-product-overlays.css`
- Legacy pages inside product shell use `kxd-product-legacy-bridge.css` until migrated to bespoke markup

---

## 10. Product language

Follow `docs/KXD-OS-PRODUCT-LANGUAGE.md`.

**Never use in user-facing UI:** Command Center, Command Hub, Control Hub, Mission Control, Opportunity Radar, militaristic framing.

Use clear operational terms: Today, Sales, Discover, Prospects, Work, Clients, Settings.

---

## 11. Role boundaries

- Staff and partner surfaces inherit the same tokens and shell quality; navigation differs by capability.
- Do not expose founder-only financial data in staff UI, APIs, exports, or search.
- Product presentation changes do not relax authorization.

---

## 12. Data and commercial integrity

- Prospect discovery remains evidence-based; do not fabricate intelligence.
- Operational certification fixtures: `OPERATIONAL_CERT:` prefix in `evidenceSummary` (`lib/sales-intelligence/radar/fixture-scope.ts`).
- Founder review fixtures separated from operational cert in intake filtering.
- Paid research providers stay off unless explicitly approved.

---

## 13. Development rules

Before building or modifying interfaces:

1. Read this document.
2. Use `AdminProductDocumentLayout` or nested product shell for new admin route groups with their own `html`/`body`.
3. Reuse `design-system/os/product` tokens; scope styles under `html.kxd-product-experience`.
4. Do not import legacy shells (`StudioOperationsChrome`) into `components/os/product/` or `components/admin/product/`.
5. After shared design-system changes, re-capture Today and Sales (`npm run capture:product-foundation-qa`) and compare to approved screenshots.
6. Update `docs/KXD-PRODUCT-ROUTE-COVERAGE.md` when shell coverage changes (`npm run generate:product-route-coverage`).
7. Run `npm run verify:product-design-guardrails` with other verification.

---

## 14. Route coverage and completion

Application-wide signature completion requires every route in `docs/KXD-PRODUCT-ROUTE-COVERAGE.md` to reach migrated + verified status.

**Statuses:**

- **composed-verified** — Founder-approved signature screen + visual QA
- **composed-pending-visual** — Canonical product composition; Playwright capture pending or under review
- **shell-only** — Transitional; legacy markup without canonical primitives (should trend to zero)
- **unmigrated** — Not on product shell or product-family tokens
- **excluded** — Public marketing, Payload CMS admin, etc.

**Scalable migration:** Shared operations primitives (`KxdPage`, `OperationsPageHero`, `OpsBriefing`) render signature product markup when the product shell is active. Bespoke screens live under `components/admin/product/`. Page architectures are tracked in `lib/design-system/product-page-architectures.ts`.

Do not claim full product unification while unmigrated or unverified routes remain.

---

## 15. Legacy presentation retirement

Legacy systems (Classic hybrid sidebar, Flagship dark preview, `StudioOperationsChrome`) remain for rollback until coverage matrix and functional verification are complete.

Opt-out: `KXD_PRODUCT_EXPERIENCE_OFF` or cookie `kxd_product_classic`.

---

Kreate by Design. One product. One visual language.