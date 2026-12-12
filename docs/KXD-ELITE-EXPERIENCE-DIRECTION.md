# KXD ELITE — product experience direction

Edition 1 exploration document. Builds on KHIG, Founder Hybrid chrome, and `docs/KXD-OS-PRODUCT-LANGUAGE.md`. Not approved for production rollout until the founder selects a concept.

## Ambition

KXD OS should feel like proprietary studio software: exclusive, precise, and rewarding to open every day. Not a recolored CRM template.

**Signals we optimize for:** exclusivity, confidence, intelligence, performance, achievement, belonging, precision, craftsmanship.

**Official color anchors**

- Brand gold: `#C2AA72`
- Monogram stroke: `#C5A65C`
- Champagne is not a primary brand expression.

## Design language (coherent system)

| Pillar | Direction |
|--------|-----------|
| Brand expression | Editorial wordmark, restrained gold as instrument not decoration, studio monogram only where identity matters |
| Surface hierarchy | Clear canvas → workspace → instrument panels → actionable rows (never flat stacks of identical cards) |
| Typography | Strong display for executive metrics; humanist sans for reading; tabular nums for pipeline data |
| Navigation | Founder rail stays authoritative; workspace content owns focus; reduce competing tabs in-command views |
| Iconography | Stroke icons, consistent 1.5px weight, no generic emoji or pill badges |
| Color & contrast | WCAG AA minimum; gold for emphasis lines and active focus, not fills |
| Interaction states | Visible focus rings, pressed depth on primary actions, no default blue controls |
| Motion | 120–200ms easing; respect `prefers-reduced-motion`; no confetti or bounce |
| Data visualization | Only metrics tied to decisions (pipeline friction, momentum, upcoming commitments) |
| Information density | Executive command favors scan lines; detail on expand or navigate |
| Achievement | Ledger-backed events only; refined recognition, no childish gamification |
| Personalization | Greeting + role context from verified session and assignments |
| Accessibility | Keyboard paths, semantic headings, contrast on all three exploration themes |

## Benchmark principles (not clones)

- **Apple:** restraint, alignment, interaction quality
- **Linear:** speed, keyboard affordances, workflow clarity
- **Porsche:** performance instrumentation, purposeful luxury
- **Ramp:** actionable financial intelligence layout
- **Strava:** meaningful progression from real activity

## KXD signature

1. **Command instrumentation** — revenue and pipeline health as a cockpit strip, not four floating tiles.
2. **Attention rail** — ranked executive priorities with explicit next action.
3. **Stage board** — horizontal pipeline truth with density, not vertical card stacks.
4. **Context column** — upcoming commitments, contributor signals, ledger achievements when data exists.
5. **Honest empties** — calm copy when a signal has no backing data.

## Reject list

Generic dashboards, washed palettes, weak type, decorative charts, glassmorphism, gold gradients, identical card grids, vanity metrics, fabricated intelligence.

## Sidebar defect (fixed in worktree)

Root cause: `kxd-os.css` applies `.kxd-os-shell .kxd-os-sidebar { background: … !important }` (light surface) while Founder Hybrid nav tokens assume a **dark rail** (including near-white active text). Active items became illegible on the forced light background.

Correction: scoped overrides in `founder-hybrid.css` under `.kxd-os-shell.kxd-founder-hybrid`, official gold accent `#C2AA72`, readable muted `#c4c0b8` on graphite `#1c1c1f` (verified >7:1 contrast).

## KXD Signature (active exploration)

Rejected: Obsidian, Atelier, Hybrid (theme-level dashboard-only concepts).

One flagship exploration — **full shell + canvas** (header, sidebar, command center) via `?experience=signature` when `KXD_SALES_DEV_ISOLATED=1`:

- Classic (certified): `/admin/sales`
- **KXD Signature:** `/admin/sales?experience=signature`
- Hub: `/admin/operations/staff/oversight/sales-review`

## Engineering guardrails

- No change to certified business logic, auth, payroll, or production data paths.
- Achievement UI reads `sales-achievement-events` only; never invent events.
- Financial privacy and role permissions unchanged.
- Concepts are CSS + presentation layer; classic `PipelineScreen` remains default.

## Acceptance questions (before broad rollout)

See directive §12 — all must be yes for the chosen concept before Edition-wide implementation.