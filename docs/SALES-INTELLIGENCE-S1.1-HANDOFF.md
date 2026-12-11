# Sales Intelligence S1.1 — Executive handoff

Branch: `feat/sales-intelligence-s1` (worktree `.worktrees/feat-sales-intelligence-s1`)  
Production: unchanged (no push, deploy, or prod DB).

## Executive verdict

**Conditional GO for founder browser review on isolated SQLite.** Database-backed prospect, activity, booking, achievement, and radar intake paths are implemented and certified by `verify:sales-intelligence-s1-operational` (11/11). Live Google Calendar booking and production Postgres migration remain gated. Cathy compensation and production account remain draft-only.

## S1.1 certification

| Check | Result |
|-------|--------|
| Synthetic BDS user + actor | PASS |
| Prospect create/update | PASS |
| Activity persistence | PASS |
| Simulated booking persisted | PASS |
| Test provider booking | PASS |
| Achievement idempotent award | PASS |
| Performance rollup | PASS |
| Radar manual intake | PASS |
| Financial privacy scripts | PASS |
| `tsc --noEmit` | PASS |
| `npm run build` | PASS |

Full staff UI browser walkthrough (desktop/mobile) should use dev server + seeded users (see local dev doc).

## Database environment

- **Storage:** ~60 GiB free (passes 50 GiB gate).
- **Worktree DB:** SQLite `storage/qa/sales-intelligence-s1.sqlite` via `PAYLOAD_SQLITE_PATH` (no `DATABASE_URI`).
- **Isolation flag:** `KXD_SALES_DEV_ISOLATED=1` required for seed/cert writes.
- **Primary `.env.local`:** not symlinked; production Neon not used in this worktree.

## S2 booking

| Capability | Status |
|------------|--------|
| Persisted `sales-meeting-bookings` with full status enum | **Working (DB)** |
| Idempotency + concurrent slot guard | **Working (DB)** |
| Simulated mode (default) | **Working** — no calendar, no meeting points |
| Test provider (`KXD_SALES_BOOKING_PROVIDER=test`) | **Tested** — points awarded |
| Live Google (`KXD_SALES_BOOKING_LIVE=1`) | **Readiness** — wired via `createCalendarEvent`, `sendUpdates: none` default |
| Staff private calendar hygiene | **Working** — free/busy only for availability |
| Reschedule/cancel/outcome API surface | **Partial** — `updateFounderMeetingOutcome` in service; founder UI hook pending |

## S2.5 meeting intelligence

- Expanded deterministic brief (verified vs notes, objections, next steps, sources).
- One-page cheat sheet route: `/admin/sales/meeting-prep/[leadId]/cheat-sheet` (founder-only).
- Print-friendly cheat sheet (browser print; react-pdf not required for this slice).

## S3 scoreboard

- Persisted `sales-achievement-events` with idempotent `sourceEventKey`.
- Staff performance API + UI rollup and leaderboard.
- Simulated bookings explicitly excluded from meeting awards.

## S4/S5 Radar

- Persisted `sales-radar-reviews` + manual staff intake API.
- Founder discover queue table on `/admin/sales/discover`.
- Paid providers / $50 research budget: **not activated**.

## Cathy onboarding

- Draft template unchanged (`lib/staff/compensation/templates.ts`).
- Founder oversight page: `/admin/operations/staff/oversight/sales-compensation` (no activation).

## Tyler operational readiness

- BDS workspace unchanged; test booking + performance ledger work for BDS actor in certification.

## My Earnings

- Links to authoritative `my-time-pay` and time clock; draft compensation visible for CDS only.
- Full payroll settlement on SQLite dev: **requires local Postgres** (documented).

## Financial privacy

- `verify:sales-intelligence-s1-privacy` and `verify:staff-sales-financial-privacy`: PASS.

## Local preview URLs (PORT=3001)

| Surface | URL |
|---------|-----|
| Founder sales | http://localhost:3001/admin/sales |
| Opportunity Radar | http://localhost:3001/admin/sales/discover |
| Meeting prep | http://localhost:3001/admin/sales/meeting-prep/{leadId} |
| Staff sales home | http://localhost:3001/admin/operations/staff/sales |
| Follow-ups | http://localhost:3001/admin/operations/staff/sales/follow-ups |
| Meetings | http://localhost:3001/admin/operations/staff/sales/meetings |
| Performance | http://localhost:3001/admin/operations/staff/sales/performance |
| My Earnings | http://localhost:3001/admin/operations/staff/sales/earnings |
| Resources | http://localhost:3001/admin/operations/staff/sales/resources |
| Compensation oversight | http://localhost:3001/admin/operations/staff/oversight/sales-compensation |

## Safe local login

```bash
npm run seed:sales-intelligence-dev
```

Read emails from command output; passwords in `/tmp/kxd-sales-intelligence-dev-credentials.json` only.

- Founder: `sales-dev+founder@kxd-sales-intelligence-verify.local`
- Tyler (BDS): `sales-dev+bds@...`
- Cathy (CDS): `sales-dev+cds@...`

Use normal Payload admin login at `/admin`. No production impersonation bypass. Existing operator staff preview APIs remain separate.

## Local commits

Create after review (scoped):

1. `feat(sales-intelligence): S2/S3 persisted bookings, ledger, radar intake`
2. `docs: S1.1 local dev and handoff`

## Remaining blockers

- Production Postgres migration apply (`migrations/20261203_sales_intelligence_s2_s3_radar.ts`) after founder authorization.
- Live booking: OAuth verification + explicit approval before `KXD_SALES_BOOKING_LIVE=1` in any shared environment.
- Founder UI to mark meeting attended/no-show (service ready).
- Automated research providers and budget enforcement.
- Full browser QA sign-off on mobile layouts (recommended founder pass).

## Production release checklist

1. Apply migration on staging Neon; verify Payload collection parity.
2. Run full verify suite against staging (not SQLite).
3. Confirm financial privacy scripts on staging data.
4. Founder approves live booking flag and Google invite policy (`sendUpdates`).
5. Founder approves Cathy email, start date, compensation activation (separate payroll work).
6. Merge `feat/sales-intelligence-s1`; single controlled deploy; smoke test staff + founder sales paths.
7. Do **not** enable paid radar providers without budget approval.