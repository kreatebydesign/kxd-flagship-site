# Signature V2 visual QA (local)

Captured against `http://localhost:3001` with `KXD_SALES_DEV_ISOLATED=1`.

| Asset | Description |
|-------|-------------|
| `desktop-1440-viewport.png` | 1440×900 viewport, sidebar + masthead |
| `desktop-fullpage.png` | Full-page scroll (mobile-emulated width during first capture) |
| `mobile-390-fullpage.png` | 390×844 mobile metrics, stacked layout |

## Attention count check (founder seed)

On `?experience=signature-v2`, hero subline reported **2 in queue** with **2** executive queue rows (`[DEV]` needs-response set), aligned with **Needs Response · 2** in the pipeline donut legend.

## Regression

- `npm run verify:sales-intelligence-s1-privacy` — passed (Dec 3, 2026 local run)
- `npm run verify:sales-intelligence-s1-operational` — run in isolated worktree before merge