# KXD OS Experience Design System (Edition 1)

Companion to `docs/KXD-OS-EXPERIENCE-AUDIT-20261210.md`. This document defines the **unified semantic model** for authenticated KXD OS UI.

## 1. Identity

| Element | Value | Usage |
|---------|-------|--------|
| Obsidian rail | `#0C0B0A` | Founder sidebar background |
| Rail text (primary) | `#F5F2EB` | Active / hover nav |
| Rail text (muted) | `#B8B2A6` | Default nav, tools |
| KXD gold | `#C2AA72` | Active indicator, rare brand moments |
| Workspace canvas | `#ECE8E1` | Founder page background |
| Workspace surface | `#FAF8F4` | Cards, header, panels |
| Workspace ink | `#141312` | Headlines, body |
| Workspace muted | `#5A5650` | Secondary copy |
| Workspace border | `#D4CEC3` | Dividers, card borders |
| Control fill | `#FFFFFF` | Inputs on founder workspace |
| System accent (staff shell) | `#0071E3` | Default buttons/links outside founder profile |

## 2. Shell profiles

### Founder hybrid (`.kxd-founder-hybrid`)

- **Fixed light workspace** regardless of `html[data-theme]`.
- Obsidian sidebar always; monogram in executive header.
- Primary navigation: `lib/admin/founder-hybrid/nav.ts` (`FOUNDER_PRIMARY_NAV`).
- Hide: executive workspace tabs, header Intelligence trigger (Insights in rail).
- Typography display: Georgia stack on headings.

### Standard operator shell

- Respects light/dark/system via `html[data-theme]`.
- Light-first tokens in `:root`; dark mirror in `html[data-theme="dark"]`.
- Sidebar: neutral surface (not obsidian) unless founder profile active.

### Client portal (CES)

- `design-system/ces/styles/*` — do not import founder hybrid into portal trees.

## 3. Semantic CSS variables (workspace)

Use these names in components; never hard-code hex in TSX.

| Role | Variable |
|------|----------|
| Page background | `--kxd-os-bg-page` |
| Card surface | `--kxd-os-bg-surface` |
| Input background | `--kxd-os-bg-elevated` |
| Primary text | `--kxd-os-text-primary` |
| Secondary text | `--kxd-os-text-secondary` |
| Border | `--kxd-os-border-default` |
| Focus ring | `--kxd-os-shadow-focus` |
| Founder gold accent | `--kxd-os-accent` (remapped in founder profile) |

Intelligence-specific surfaces use `--kxd-os-intel-*` only inside intel panels, not global chrome.

## 4. Component primitives

Defined in `design-system/os/styles/kxd-os.css` (Batch A):

- Shell: `.kxd-os-app`, `.kxd-os-sidebar`, `.kxd-exec-header`
- Actions: `.kxd-os-btn--primary|secondary`
- Forms: `.kxd-os-field`, `.kxd-os-input`, `.kxd-os-label`
- Data: `.kxd-os-card`, `.kxd-os-tabular`
- States: empty, dialog, meta typography roles (`--kxd-os-type-*`)

Agreement workspaces add `design-system/agreement/*` scoped under `.kxd-strategic-agreement`.

## 5. Contrast rules

- Body text minimum **4.5:1** against surface.
- Large headings minimum **3:1**.
- Founder hybrid: if global dark theme is enabled, **re-assert workspace tokens on `.kxd-founder-hybrid`** before shipping any form work.
- Gold is never used for small text on light backgrounds without a dark panel behind it.

## 6. Chrome behavior

| Route pattern | Quick actions default |
|---------------|------------------------|
| `/admin/operations/client-command/*` | Hidden |
| `/admin/operations/clients` | Hidden |
| `/admin/work/*` | Hidden |
| `/admin/sales/*` | Hidden |
| Other studio routes | Shown unless page opts out |

Persistent layout pages must **not** force `showQuickActions: true` via chrome patch when the prop is omitted.

## 7. Composition primitives (Phase 2)

| Concern | Classes |
|---------|---------|
| Page / record header | `.kxd-os-page-header`, `.kxd-os-page-header__title` |
| Breadcrumbs | `.kxd-os-breadcrumbs` |
| Metadata / money | `.kxd-os-meta-row`, `.kxd-os-amount` |
| Support copy | `.kxd-os-prose--support` |
| Tables | `.kxd-os-table--experience` |
| Empty / loading / error | `.kxd-os-state-panel` |

Source: `design-system/os/styles/experience-composition.css` (loaded in operations, sales, work layouts).

## 8. File ownership

| Concern | Owner file |
|---------|------------|
| Global OS tokens + primitives | `design-system/os/styles/kxd-os.css` |
| Founder profile | `design-system/os/styles/founder-hybrid.css` |
| Experience composition | `design-system/os/styles/experience-composition.css` |
| TS token exports | `design-system/os/tokens/` |
| KHIG narrative | `design-system/khig/` |
| Strategic agreement presentation | `design-system/agreement/` |