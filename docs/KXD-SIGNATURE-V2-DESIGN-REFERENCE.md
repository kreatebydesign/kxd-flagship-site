# KXD Signature V2 — Design Reference (dev preview)

**Status:** Development-only exploration on isolated sales intelligence worktree.  
**Param:** `?experience=signature-v2`  
**Classic and Signature V1 remain unchanged and available.**

## Intent

Signature V2 is a flagship application shell for founder sales: dense executive composition, calibrated typography, sidebar iconography, verified data visualization, and a premium team performance surface. It does not replace certified Classic pipeline logic.

## Shell

| Layer | Token / behavior |
|-------|------------------|
| Document class | `html.kxd-signature-v2-experience` |
| Canvas | Graphite `#0e0e10`, carbon panels `#16161a` |
| Accent | Gold `#c2aa72`, monogram `#c5a65c` |
| Display type | Iowan / platform display stack |
| UI type | Platform sans |
| Sidebar | Dark graphite rail, mask-based nav icons per route, gold active state (inherits founder-hybrid contrast fix) |
| Main | Full-width, zero max-width page padding waste |

## Dashboard regions

1. **Masthead** — identity, dev badge, hero metric “Need your judgment now” (aligned count).
2. **Executive attention queue** — same review set as count (`needs-response` + `new-leads`, signature filter).
3. **Upcoming commitments** — scheduled follow-ups from executive context.
4. **Commercial instrumentation** — four KPI tiles, pipeline donut (stage distribution), 14-day activity sparkline (sales-activities).
5. **Team performance** — points rollup from `sales-achievement-events`.
6. **Achievement presentation** — ring badges + ledger lines from executive context.

## Data boundaries

- No invented metrics. Sparkline and team points require Payload collections; empty states are explicit.
- Financial totals use existing workspace loaders (`totalValueOpen`, etc.).
- Privacy: no cross-staff financial exposure beyond existing certified rules; V2 is presentation only.

## Files

- `components/admin/sales/signature-v2/FounderSignatureV2CommandCenter.tsx`
- `components/admin/sales/signature-v2/SignatureV2Charts.tsx`
- `components/admin/sales/signature-v2/SignatureV2ShellAttacher.tsx`
- `design-system/os/styles/kxd-signature-v2.css`
- `lib/sales/signature-v2-context.ts`
- `lib/sales/signature-executive-attention.ts`

## QA checklist

- Desktop 1440 / 1920: full grid, donut + sparkline visible.
- Mobile: panels stack 12-col, masthead single column.
- Compare hero count to queue length (should match review set semantics).
- Classic `/admin/sales` and V1 `?experience=signature` unchanged.
- Run `npm run verify:sales-intelligence-s1-operational` when available.