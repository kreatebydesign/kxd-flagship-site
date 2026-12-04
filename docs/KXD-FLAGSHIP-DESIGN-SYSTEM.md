# KXD OS Flagship Design System (Edition 1)

**Status:** Development preview in isolated sales intelligence worktree. Not certified for production.

## Architectural direction

One cohesive proprietary visual system for Founder OS, operations modules, employee workspaces, and (future) portal surfaces. Functional layouts differ by role; tokens, shell, typography, iconography, and flagship components are shared.

**Do not** maintain parallel theme CSS per module. Extend:

- `design-system/os/styles/kxd-os.css` (existing system of record styles)
- `design-system/os/flagship/` (flagship tokens, shell, components)
- `components/os/` primitives (`KxdButton`, `KxdTable`, …)
- `components/os/flagship/` (charts, recognition, performance, shell attacher)

## Brand tokens

| Token | Value |
|-------|--------|
| Gold | `#C2AA72` |
| Monogram stroke | `#C5A65C` |
| Surfaces | void, graphite, carbon, slate, elevated |

Document class: `html.kxd-flagship-experience`

## Dev preview URLs (port 3001, isolated)

| Surface | URL |
|---------|-----|
| Founder sales flagship | `/admin/sales?experience=signature-v2` |
| Design system review | `/admin/operations/design-system/flagship-review` |
| Staff flagship (current session) | `/admin/operations/staff/sales?experience=flagship` |
| Cathy flagship | Review hub → “Cathy — flagship workspace preview” |
| Tyler flagship | Review hub → “Tyler — flagship workspace preview” |
| Certified Classic sales | `/admin/sales` |

## Rollout sequence (founder approval required)

1. Refine flagship Sales (founder + staff previews).
2. Certify design system review page as internal reference.
3. Module-by-module adoption: Today → Work → Clients → Finance → …
4. Each module certified before production release; Classic remains until replaced.

## Privacy

Employee flagship previews use existing staff scoping. No founder financial aggregates, project values, or cross-team compensation in staff views.