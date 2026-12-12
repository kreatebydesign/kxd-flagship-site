# KXD OS — Global Experience Audit (10 Dec 2026)

**Isolation branch:** `design/kxd-os-experience-optimization-20261210`  
**Baseline production reference:** `5279663d353f093628df4c8086ae57e588ba79ef` (`fix(strategic-agreement): Primal client signing issuance (P0) #153`)  
**Worktree:** `.worktrees/kxd-os-experience-optimization-20261210`  
**Scope:** Codebase audit against production main; no production deploy or data changes.

---

## Executive summary

KXD OS has a strong foundation (`design-system/os/styles/kxd-os.css`, KHIG tokens, Founder Hybrid shell) but **theme inheritance** and **chrome state patching** cause production-visible defects: unreadable form fields, duplicate Intelligence controls, and client quick actions bleeding into focused workspaces (including strategic agreements).

The fix direction is **one semantic token stack** with explicit **shell profiles** (Founder Hybrid = fixed light workspace + obsidian rail), not page-by-page CSS overrides.

---

## Phase 1 — Audit findings

### Cross-cutting (platform)

| Area | Finding | Severity |
|------|---------|----------|
| Theme | `html[data-theme="dark"]` retargets global `--kxd-os-*` on `<html>`. Founder Hybrid sets light workspace tokens on `.kxd-founder-hybrid` but did not remap `--kxd-os-bg-elevated` / intel input tokens. **Inputs use dark elevated surfaces with dark founder text** when OS theme is Dark/System. | P0 |
| Tokens | Parallel token sources: `design-system/os/tokens/*`, `design-system/tokens/*`, `design-system/khig/tokens/*`, and ~24k lines in `kxd-os.css`. Risk of drift and one-off overrides. | P1 |
| Chrome | `OperationsShell` persistent layout: child pages call `chrome.patch({ showQuickActions: true })` when prop omitted, **overriding** `resolveStudioShowQuickActions()` (which correctly hides quick actions on `client-command/*`). | P0 |
| Navigation | Founder primary rail (7 items + Settings/Platform) matches approved IA direction. Legacy `NAV_GROUPS` still exposed under “Platform tools”. Sidebar foot still exposes Payload + duplicate ritual affordances unless hidden by Founder Hybrid CSS. | P1 |
| Intelligence | Executive header mounts `KxdIntelligenceTrigger` while founder rail includes **Insights** → duplicate entry points on desktop (mobile already hid header intel). | P0 |
| Staff / client | Staff shell correctly restricted; portals use CES design system (`design-system/ces/*`) separate from operator OS. | OK |
| Payload | “Payload” CMS link remains in founder sidebar foot (intentional for founders; staff hidden). | P2 (governance) |

### Surfaces reviewed (code + existing QA scripts)

| Surface | Notes |
|---------|--------|
| Today | Ritual route; Founder Hybrid arrival header; separate from persistent shell. |
| Work | `showQuickActions={false}` on page; work engine founder hybrid styles present. |
| Clients / Client Command | Persistent shell; quick-action regression via chrome patch; command workspace action groups dense on founder hybrid. |
| Sales | Pipeline uses `showQuickActions={false}`; `getSalesWorkspace()` server load — digest errors likely transient RSC (see below). |
| Finance (`/admin/operations/accounts`) | Grouped under founder “Finance”; payroll separate top-level link (IA note). |
| Payroll | Founder nav: `/admin/operations/staff/oversight#payroll-review`; should nest under Finance long-term. |
| Team | Oversight + training paths in advanced tools. |
| Insights | `/admin/operations/intelligence` + header intel drawer (duplicate). |
| Settings / Platform | Footer links in founder rail — appropriate separation from daily ops. |
| Strategic agreement | `/admin/operations/client-command/:id/commercial/strategic-agreement/:contractId` — toolbar inputs, header/signing layout, quick actions clutter. |
| Employee dashboards | Staff variant shell; reduced nav. |
| Client portals | CES tokens; not affected by founder hybrid patch. |

### Production agreement workspace (founder-reported)

| # | Symptom | Root cause (verified) |
|---|---------|------------------------|
| 1 | Pale sidebar labels on light background | Likely **sidebar foot** / legacy link colors when global light sidebar tokens apply, or low-contrast muted text on **workspace** panels mistaken for rail. Founder rail uses obsidian + `#b8b2a6` muted (PASS on dark). Foot `Payload` / meta links needed explicit dark-rail colors. |
| 2 | Near-black inputs, dark text | **Dark theme elevated background** + founder **dark text** tokens on inputs (see cross-cutting). |
| 3 | Overlapping / duplicate Intelligence header controls | Header `KxdIntelligenceTrigger` + rail **Insights** + sliding intel workspace. |
| 4 | Excessive client quick actions above agreement | **Chrome patch** forced `showQuickActions: true` whenever `clientId` present → `ClientQuickActions` compact bar. |
| 5 | Unbalanced title vs signing controls | Toolbar wraps in single flex row; signing fields not grouped. Addressed with issuance panel grid CSS. |

### Desktop / mobile

- Founder Hybrid mobile: sidebar off-canvas, header intel hidden `<900px` (now hidden at all breakpoints).
- Tables/cards: broad use of `kxd-os-card`, `kxd-os-tabular`; founder hybrid spacing refinements in `founder-hybrid.css`.
- Touch targets: mobile nav toggle meets ~44px min height.

### Accessibility

- OS tokens document WCAG-oriented intel colors; founder hybrid theme bug caused **contrast failure** on inputs (P0).
- Focus rings use `--kxd-os-shadow-focus` on standard controls.
- Recommendation: run axe/playwright on authenticated routes after P0 merge.

### Sales server error `1450910996`

- **Not present in repository** (standard **Next.js/React digest**, not an app error code).
- Production `app/admin/sales/page.tsx` loads `getSalesWorkspace()` inside RSC; failures surface as generic error UI with digest.
- **Likely causes:** transient DB/API fault, stale client bundle after deploy, or session edge during Sales System integration testing.
- **Coordination:** treat as **incident signal**, not a stable product defect, until reproduced on production main with server logs matching digest + route `/admin/sales`.
- **Read-only:** no code change on Sales integration worktrees (`integration/sales-intelligence-20261209`, `ops/sales-commercial-activation-20261210`) as part of this branch.

---

## Phase 2 — Unified design system direction

### Principles (preserve KXD identity)

1. **Obsidian founder rail** (`#0C0B0A`) + **KXD gold** (`#C2AA72`) for active state accents only.
2. **Warm light workspace** (`#ECE8E1` canvas, `#FAF8F4` surfaces) for founder hybrid — **not** tied to global dark mode.
3. **Graphite typography** on workspace; **cream/white** type on sidebar.
4. **System blue** remains default interactive accent for non-founder staff shell; gold for founder chrome accents.
5. **Semantic tokens only** in product UI; no raw hex in components.

### Shell profiles

| Profile | Root class | Theme behavior |
|---------|------------|----------------|
| Standard operator | `.kxd-os-shell--app` | Follows `html[data-theme]` light/dark/system |
| Founder hybrid | `.kxd-os-shell--app.kxd-founder-hybrid` | **Fixed light workspace**; sidebar always obsidian; `color-scheme: light` on shell |
| Client portal (CES) | `.kxd-ces-app` | Brand signature CSS; isolated from OS |

### Canonical token files

| Layer | Source of truth |
|-------|-----------------|
| CSS variables | `design-system/os/styles/kxd-os.css` (`:root` + `html[data-theme="dark"]`) |
| TS export (components) | `design-system/os/tokens/*` |
| Founder profile overrides | `design-system/os/styles/founder-hybrid.css` |
| KHIG documentation | `design-system/khig/*` |

### WCAG AA

- Workspace body text: `#141312` on `#FAF8F4` (pass).
- Sidebar muted: `#B8B2A6` on `#0C0B0A` (pass).
- Inputs (post-fix): `#141312` on `#FFFFFF` elevated (pass).
- Gold on obsidian for active nav: accent border + inset bar; label `#FFFFFF` on active (pass).

---

## Phase 3 — Information architecture

### Current founder primary (approved direction)

Today → Work → Clients → Sales → Finance → **Payroll** → Team → Insights  
Footer: Settings · Platform · Platform tools (legacy nav)

### Recommendations (founder approval required before routing changes)

| Item | Recommendation | Routes preserved |
|------|----------------|------------------|
| Payroll | Nest under **Finance** as sub-destination (keep `#payroll-review` deep link) | Yes |
| Insights | Single entry: rail **Insights**; header trigger removed in founder hybrid | Yes |
| Duplicates | Collapse “Platform tools” duplicates once primary rail coverage confirmed | Yes |
| Technical | Settings + Platform remain out of primary seven | Yes |

**No routes removed** in this initiative without explicit approval.

---

## Phase 4 — Implementation plan

### P0 (this branch — prepared)

| Fix | File(s) |
|-----|---------|
| Stop quick-action override on client-command pages | `components/admin/operations/shared/OperationsShell.tsx` |
| Lock founder hybrid workspace tokens under dark HTML theme; input readability | `design-system/os/styles/founder-hybrid.css` |
| Hide duplicate header Intelligence when Insights is in rail | `design-system/os/styles/founder-hybrid.css` |
| Sidebar foot contrast on obsidian rail | `design-system/os/styles/founder-hybrid.css` |
| Strategic agreement signing layout | `design-system/agreement/kxd-strategic-agreement-review.css` |

### P1 (next)

- Consolidate duplicate TS token trees; generate CSS from tokens or document single writer.
- Form/table systems: shared `kxd-os-field`, `kxd-os-tabular` audit script across admin routes.
- Client command header action groups: progressive disclosure pattern.
- Remove or gate Payload link behind founder tooling.
- Automated visual regression: extend `scripts/capture-founder-hybrid-visual-qa.ts` with client-command + agreement routes.

### P2 (refinement)

- Dark mode for staff shell polish (non-founder).
- Portal parity pass with CES signature doc.
- Empty/loading/error state copy pass per `docs/KXD-OS-PRODUCT-LANGUAGE.md`.

---

## Validation

After P0 merge to integration branch:

```bash
cd .worktrees/kxd-os-experience-optimization-20261210
npm run build
# Optional local visual capture (credentials required):
# QA_BASE_URL=http://localhost:3014 KXD_LOCAL_QA_EMAIL=... KXD_LOCAL_QA_PASSWORD=... \
#   npx tsx scripts/capture-founder-hybrid-visual-qa.ts
```

### Screenshots

Capture to `storage/perf/founder-hybrid-visual/<timestamp>/` when local QA auth is available. Before/after pairs:

- `client-command/1/commercial/strategic-agreement/9` (or local fixture contract)
- `/admin/operations/clients`, `/admin/sales`, `/admin/work`, `/admin/operations/today`

---

## Recommended release sequence

1. **Tonight:** no change to production main; preserve Sales/Primal/payroll certification worktrees.
2. **Merge P0** from `design/kxd-os-experience-optimization-20261210` into a neutral integration branch (not payroll/sales release branches).
3. **Founder QA** on strategic agreement + client-command with Dark/System theme preference enabled.
4. **P1 token consolidation** in follow-up branch.
5. **IA adjustments** (Payroll under Finance) only after founder sign-off on wireframe.

---

## Architecture impact

- **Additive CSS and chrome logic only**; no intelligence pipeline, observer, or Payload schema changes.
- Preserves Edition 1 layer boundaries and existing routes.