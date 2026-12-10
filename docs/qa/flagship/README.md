# Flagship design QA captures

Local isolated dev (`PORT=3001`, `KXD_SALES_DEV_ISOLATED=1`). Enable **Flagship preview** from the review hub before founder routes.

| File | Context |
|------|---------|
| `founder-today-1440.png` | `/admin/operations/today` with persistent Flagship preview (1440px) |
| `founder-sales-1440.png` | `/admin/sales` Flagship commercial command (1440px) |
| `design-system-cert-1440.png` | `/admin/operations/design-system/flagship-review` (1440px) |
| `cathy-flagship-1440.png` | Staff sales workspace, Cathy (CDS) via review hub flagship preview |
| `tyler-flagship-1440.png` | Staff sales workspace, Tyler (BDS) via review hub flagship preview |
| `sales-mobile-fullpage.png` | Legacy capture: founder sales signature-v2 mobile |
| `design-system-1440.png` | Legacy capture: design system review |

Staff Cathy/Tyler: review hub → **Cathy/Tyler — flagship workspace preview**, then navigate follow-ups, earnings, and relationships with preview cookie active.

Responsive captures (Playwright):

```bash
PORT=3001 npm run dev   # separate terminal
npm run verify:flagship-responsive-qa
```

Output: `docs/qa/flagship/responsive/` (founder Today, Sales, design cert at 390/768/1440/1920; Cathy/Tyler staff sales, meetings, performance at 1440).