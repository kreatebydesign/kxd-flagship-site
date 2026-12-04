# KXD Sales Intelligence — Commercial Activation Report

Engineering checkpoint for `feat/sales-intelligence-s1`. **Not** final visual sign-off, production deployment, payroll activation, or live calendar booking authorization.

## Latest local commit

Update after commit: run `git log -1 --oneline` in the worktree.

Parent checkpoint: `781d9b45` (staff Flagship surfaces + QA). This batch adds commercial activation hub, certification docs, verifier scripts, and expanded responsive QA.

## Working preview URLs (local, `PORT=3001`)

Enable Flagship: `/admin/operations/staff/oversight/sales-review` → preview toggle, or cookie `kxd_flagship_preview=1`.

| Surface | URL |
|---------|-----|
| **Commercial activation hub** | http://localhost:3001/admin/operations/staff/oversight/sales-review |
| Founder Today | http://localhost:3001/admin/operations/today |
| Founder Sales | http://localhost:3001/admin/sales |
| Opportunity Radar | http://localhost:3001/admin/sales/discover |
| Lead management | http://localhost:3001/admin/sales/leads |
| Meeting prep | http://localhost:3001/admin/sales/meeting-prep/{leadId} (from manifest on hub) |
| Staff sales (Cathy/Tyler dev users) | http://localhost:3001/admin/operations/staff/sales |
| Compensation oversight (draft) | http://localhost:3001/admin/operations/staff/oversight/sales-compensation |
| Flagship design cert | http://localhost:3001/admin/operations/design-system/flagship-review |

Dev setup: `docs/SALES-INTELLIGENCE-LOCAL-DEV.md`. Credentials: `npm run print:sales-intelligence-local-login`.

## Phase A — Visual closure

**Done (engineering):**

- Consolidated **commercial activation certification hub** with per-surface status and review links.
- Flagship routes extended for discover, leads, ops review pages; gold primary / graphite ops styling preserved.
- Staff **Resources** conversation and qualification guidance for CDS/BDS.
- Responsive QA captures: founder (today, sales, radar, leads, hub, design cert) × 390–1920; staff Cathy/Tyler meetings, performance, mobile overview.

**Pending (founder):**

- Final visual approval on conditional surfaces (see hub table).
- Spot-check classic lead management and Opportunity Radar under Flagship for any remaining light-surface contrast at your display scale.

Screenshots: `docs/qa/flagship/responsive/`.

## Phase B — Postgres certification

| Check | Result |
|-------|--------|
| Migration file `migrations/20261203_sales_intelligence_s2_s3_radar.ts` | **PASS** (present) |
| Live staging migration apply | **SKIP** (no authorized staging branch URL in this run) |
| Isolated SQLite operational cert | **PASS 11/11** (`verify:sales-intelligence-s1-operational:cert`) |
| Privacy | **PASS** (`verify:sales-intelligence-s1-privacy`) |
| Staff financial privacy | **PASS** (`verify:staff-sales-financial-privacy`) |
| Postgres dry readiness script | **PASS** (`verify:sales-intelligence-postgres-readiness`) |

**Neon (read-only assessment):** Project `kxd-flagship-db`; production on branch `main`. No dedicated active `sales-intelligence-staging` branch was authorized or created in this run (cost/authorization gate).

**Founder action for Postgres GO:** Create Neon branch (e.g. `sales-intelligence-staging`), set `KXD_SALES_STAGING_DATABASE_URL`, `KXD_SALES_STAGING_POSTGRES_CERTIFY=1`, run `migrate:local`, re-run operational + privacy + org isolation checks against staging.

## Phase C — Staff commercial readiness

### Cathy Lunger (CDS)

| Item | Status |
|------|--------|
| Flagship workspace (overview, relationships, follow-ups, meetings, performance, earnings, resources) | **Ready (isolated)** |
| Onboarding draft config | `lib/commercial-activation/cathy-onboarding-draft.ts` |
| Compensation template (draft) | `COMPENSATION_TEMPLATE_CATHY_LUNGER_DRAFT` in `lib/staff/compensation/templates.ts` |
| Production user / payroll / compensation activation | **Not done** (by policy) |
| Recognition vs wages documented | `docs/CATHY-CDS-PRODUCTION-ONBOARDING-PREP.md` |

### Tyler Rethwill (BDS)

| Item | Status |
|------|--------|
| Preserve single production account | **Policy documented** (`TYLER_ACCOUNT_PRESERVATION`) |
| Dev rehearsal user | `sales-dev+bds@...` |
| Flagship staff subroutes | **Conditional certified** (isolated) |

## Phase D — Google Calendar live readiness

**Implemented:** `google-booking-provider`, free/busy availability (`founder-availability.ts`), OAuth env contract in `lib/google/calendar/validation.ts`, default `sendUpdates: "none"`.

**Not activated:** `KXD_SALES_BOOKING_LIVE=1`, real invites, production OAuth changes.

Instructions: `docs/GOOGLE-CALENDAR-LIVE-ACTIVATION.md`.

## Phase E — Founder meeting intelligence

**Certified (engineering):** Deterministic meeting brief (`lib/sales-intelligence/executive/meeting-brief.ts`) with verified facts vs assumptions; route `/admin/sales/meeting-prep/[leadId]`.

**Pending:** Founder content review on live prospects; PDF/print polish if required for exec rituals.

## Phase F — Opportunity Radar

**Implemented:** Manual intake, review queue UI, intent classification, dedup/evidence fields, zero provider cost default.

**Not activated:** Paid providers, automated outreach.

Path and cost notes: `docs/OPPORTUNITY-RADAR-ACTIVATION.md`.

## Phase G — End-to-end commercial certification

Verifier chain: **`npm run verify:commercial-workflow-e2e`** — **PASS** (privacy, financial privacy, operational 11/11, postgres dry).

| Stage | System | Isolated status |
|-------|--------|-----------------|
| Discovery | Radar manual intake + discover UI | Certified |
| Qualification | Staff prospect + radar classification | Certified |
| Assignment | Existing staff prospect ownership | Certified |
| Conversation / outreach | Activity APIs | Certified |
| Follow-up | Staff follow-ups workspace | Conditional visual |
| Meeting book | Staff meetings (simulated default; test provider in cert DB) | Certified |
| Founder prep | Meeting brief | Certified |
| Proposal | Existing founder proposals | Reuse (not re-tested in this chain) |
| Won → client | Existing onboarding | Reuse (not re-tested in this chain) |

Failure paths: idempotent booking, slot taken, live_disabled without flag — covered in operational cert.

## Phase H — Flagship adoption

Matrix: `docs/FLAGSHIP-PLATFORM-ADOPTION-MATRIX.md`. Sales activation path only; other modules remain classic.

## Validation run (this checkpoint)

| Command | Result |
|---------|--------|
| `npx tsc --noEmit` | Pass |
| `npm run build` | Pass |
| `npm run verify:commercial-workflow-e2e` | Pass |
| `npm run verify:flagship-responsive-qa` | Pass (expanded routes) |

## Remaining founder decisions

1. Visual sign-off on conditional surfaces (hub checklist).
2. Authorize Neon staging branch + migration apply (no production main migrate without approval).
3. Cathy production email, start date, capability assignment.
4. Compensation / payroll activation (separate from recognition points).
5. Calendar: staging test with `KXD_SALES_BOOKING_LIVE=1` and invite policy.
6. Opportunity Radar: approve any paid provider budget (optional).
7. Merge/deploy authorization for `feat/sales-intelligence-s1`.

## Controlled production release plan

1. Create **staging** Neon branch; apply `20261203_sales_intelligence_s2_s3_radar` migration only on staging.
2. Run full verify suite on staging Postgres (operational, privacy, financial privacy, direct URL/export checks).
3. Founder visual pass on Flagship surfaces (desktop, tablet, mobile).
4. Staging calendar test (`BOOKING_PROVIDER=test` then optional `BOOKING_LIVE=1`).
5. Single merge to release branch; **one** controlled Vercel production deploy.
6. Post-deploy smoke: founder sales, discover, staff sales login (Tyler), **no** Cathy production until step 3–4 of onboarding prep complete.
7. Enable live booking and Cathy compensation only via explicit follow-up change sets (no bundled activation).

---

Related: `docs/FLAGSHIP-COMMERCIAL-READINESS.md`, `docs/SALES-INTELLIGENCE-S1.1-HANDOFF.md`.