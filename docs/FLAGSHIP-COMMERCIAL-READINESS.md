# KXD Flagship commercial readiness

Branch: `feat/sales-intelligence-s1`  
Foundation: shared Flagship design system (`design-system/os/flagship/`, `components/os/flagship/`).  
Production approval: **pending** (isolated dev only).

## Local preview

| Surface | URL |
|---------|-----|
| Review hub | http://localhost:3001/admin/operations/staff/oversight/sales-review |
| Founder Today | http://localhost:3001/admin/operations/today |
| Founder Sales | http://localhost:3001/admin/sales |
| Design certification | http://localhost:3001/admin/operations/design-system/flagship-review |
| Staff sales (Cathy/Tyler) | http://localhost:3001/admin/operations/staff/sales |
| Follow-ups | http://localhost:3001/admin/operations/staff/sales/follow-ups |
| Meetings | http://localhost:3001/admin/operations/staff/sales/meetings |
| Performance | http://localhost:3001/admin/operations/staff/sales/performance |
| Earnings | http://localhost:3001/admin/operations/staff/sales/earnings |
| Resources | http://localhost:3001/admin/operations/staff/sales/resources |
| Meeting prep (founder) | http://localhost:3001/admin/sales/meeting-prep/{leadId} |

Enable **Flagship preview** on the review hub before founder routes. Staff flagship uses the same cookie when previewing Cathy or Tyler from the hub.

## Staff sales Flagship coverage

| Route | Flagship when preview on |
|-------|-------------------------|
| Overview | Yes |
| Follow-ups | Yes |
| Meetings | Yes |
| Performance | Yes |
| Earnings | Yes |
| Resources | Yes |
| Relationships (CDS) | Yes |
| Prospect detail `[leadId]` | Yes |

## Google Calendar readiness (assessment)

| Item | Isolated dev | Production |
|------|----------------|------------|
| Simulated booking + DB persistence | Working | N/A |
| Practice availability slots | Working | N/A |
| `KXD_SALES_BOOKING_PROVIDER=test` | Certified in operational script | Staging only with approval |
| `KXD_SALES_BOOKING_LIVE=1` | Wired (`google-booking-provider`, free/busy availability) | **Not activated** — requires OAuth + founder approval |
| Staff calendar privacy | Free/busy only in availability path | Same design |

## Postgres readiness (assessment)

| Item | Status |
|------|--------|
| Visual review / dev | SQLite `storage/qa/sales-intelligence-s1.sqlite` |
| Operational certification | `storage/qa/sales-intelligence-cert.sqlite` via `verify:sales-intelligence-s1-operational:cert` |
| Production Neon | **Not applied** in this worktree; migration `20261203_sales_intelligence_s2_s3_radar.ts` awaits authorized staging apply |
| Full payroll settlement UI | Documented as requiring Postgres wage tables |

## Verification commands

```bash
npm run clean:sales-intelligence-visual-cert-fixtures
npm run seed:sales-intelligence-visual-review
npm run verify:sales-intelligence-s1-privacy
npm run verify:sales-intelligence-s1-operational:cert
npm run verify:staff-sales-financial-privacy
npx tsc --noEmit
npm run build
npm run verify:flagship-responsive-qa   # dev server on 3001
```

## Screenshots

- `docs/qa/flagship/` — founder 1440 captures
- `docs/qa/flagship/responsive/` — Playwright output (390–1920 founder routes; Cathy/Tyler staff at 1440)

## Remaining activation requirements (production)

1. Founder final visual certification (all viewports, staff + founder).
2. Staging Postgres migration + operational/privacy scripts on staging data.
3. Production user provisioning for Cathy and Tyler (no dev emails).
4. Compensation and payroll activation (explicit founder approval).
5. Google Calendar live booking policy and OAuth verification.
6. Single controlled deploy; no paid radar providers without budget approval.

See `docs/CATHY-CDS-PRODUCTION-ONBOARDING-PREP.md` for CDS go-live steps.