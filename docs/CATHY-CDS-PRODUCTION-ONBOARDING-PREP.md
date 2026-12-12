# Cathy (CDS) production onboarding prep

Draft only. No production account, payroll activation, or compensation changes in isolated dev.

Code reference: `lib/commercial-activation/cathy-onboarding-draft.ts` and `lib/staff/compensation/templates.ts` (`COMPENSATION_TEMPLATE_CATHY_LUNGER_DRAFT`).

## Recognition points vs monetary compensation

- **Scoreboard points** (`qualifiedMeetingBooked`, `qualifiedMeetingAttended`, and related catalog entries) are **nonfinancial recognition only**. They do not create payroll liability.
- **Simulated** meeting bookings award **zero** meeting points.
- **Test/live** provider confirmed bookings may award `qualifiedMeetingBooked` (25 pts). `qualifiedMeetingAttended` (50 pts) requires an explicit **attended** outcome; booking alone does not pay the attended bonus.
- **Draft compensation terms** (hourly, commission %, qualified meeting **bonus cents**, performance tiers) stay in **draft** until founder approves payroll activation. Do not conflate points with wages.

## Tyler preservation

- Use the **existing** Tyler Rethwill production user and BDS configuration. Do **not** create a duplicate BDS account.
- Isolated dev rehearses Tyler with `sales-dev+bds@kxd-sales-intelligence-verify.local` only.

## Role and workspace

- Staff role: `client_development_specialist` (Client Development Specialist).
- Primary workspace: `/admin/operations/staff/sales` with relationships, follow-ups, meetings, performance, earnings, resources.
- Flagship preview (isolated): enable from sales review hub; persists across staff sales subroutes when `KXD_SALES_DEV_ISOLATED=1`.

## Pre-go-live checklist (founder)

1. Confirm production Postgres migration for sales intelligence collections is applied on staging (not SQLite).
2. Create production user with CDS staff role and `staff.sales.read` (and related staff sales capabilities).
3. Assign prospects and relationship scope; verify financial privacy scripts on staging.
4. Compensation: review draft at `/admin/operations/staff/oversight/sales-compensation`. Do not activate until payroll onboarding is complete.
5. My Earnings: confirm Cathy sees only personal time, pay links, and draft compensation disclosure (no studio revenue).
6. Training and documents: link from Sales resources and staff home.
7. Live meeting booking: only after Google OAuth verified and founder approves `KXD_SALES_BOOKING_LIVE=1` and invite policy.

## Isolated dev rehearsal (current)

```bash
npm run seed:sales-intelligence-dev
npm run seed:sales-intelligence-visual-review
```

Review hub: preview Cathy flagship workspace → exercise overview, follow-ups, meetings (simulated slots), performance ledger, earnings, relationships.

## Credentials and support

- Dev CDS email: `sales-dev+cds@kxd-sales-intelligence-verify.local` (password in `/tmp/kxd-sales-intelligence-dev-credentials.json`).
- Production Cathy email and start date: set at go-live (not in repo).

## Blockers before production GO

- Staging migration + privacy verification on Postgres.
- Founder visual certification of Flagship staff paths (all viewports).
- Explicit approval for compensation activation (separate payroll track).
- Optional: live Google Calendar booking policy.