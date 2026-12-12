# Sales integration — execution checklist

**Status:** Isolated integration executed on branch `integration/sales-intelligence-20261209` (worktree `.worktrees/integration-sales-intelligence-20261209`). Primal signing stays isolated in `.worktrees/primal-signing-p0`. **No production merge/deploy.**

| Checkpoint | Value |
|------------|--------|
| Sales RC SHA | `4c84d6e5c737cf578cdf94bc07419d609f9098d9` |
| Recovery tag | `rc/kxd-os-sales-intelligence-20261209` |
| Branch | `feat/sales-intelligence-s1` |
| Worktree | `.worktrees/feat-sales-intelligence-s1` |
| Integration base | `3c8ff68d3a785c2b3500eebbf63dff3711557fea` (`origin/main`) |
| Integration merge | `99f33347` — `merge(sales): integrate feat/sales-intelligence-s1 at RC 4c84d6e5` |
| Conflicts resolved | `LeadsScreen.tsx` (production UX), `founder-hybrid.css` (union), `verify-staff-sales-phase1.ts` (RC RBAC) |
| Post-merge RBAC fix | `OPERATIONS_COORDINATOR` without `staff.sales.*` (merge regression) |

**Commercial launch order (not integration order):** staff onboarding → lead ownership → qualified inventory → live meetings → company email → founder pricing/closing → performance tracking. Automated external discovery is **not** a gate for initial activation.

---

## Phase 0 — Preconditions (founder)

- [x] `origin/main` baseline verified: `3c8ff68d` (Primal calendar publish #148)
- [x] Integration window approved (2026-12-09 supersede hold)
- [ ] Staging Neon branch URL in shell (`KXD_SALES_STAGING_DATABASE_URL`) — **not present in local env**
- [ ] MacBook backup / full `verify:product-certification` on `:3001` (optional heavy)
- [x] No compensation activation, no paid SaaS, no production data mutation, no outbound email (agent session)

---

## Phase 1 — Refresh refs (no primary checkout edit)

Run only from sales worktree or any clone; **do not** checkout `main` on primary if Primal agent uses it.

```bash
export WT="/Users/kxd/Desktop/!WORKSPACE/Kreate by Design/04-Website/kxd-os-primary/.worktrees/feat-sales-intelligence-s1"
export RC=4c84d6e5c737cf578cdf94bc07419d609f9098d9
export TAG=rc/kxd-os-sales-intelligence-20261209

cd "$WT"
git fetch origin
git cat-file -t "$RC" && git rev-parse "$TAG^{}" 
# Expect both to resolve to $RC

git log --oneline -1 origin/main
# Confirm matches approved Primal baseline SHA
```

**Recovery if worktree drifts:**

```bash
cd "$WT"
git checkout feat/sales-intelligence-s1
git reset --hard "$RC"   # only in sales worktree; only if directed
```

---

## Phase 2 — Create integration branch — **DONE**

```bash
cd "$WT"
git fetch origin
BASE=<FOUNDER_CONFIRMED_ORIGIN_MAIN_SHA>   # e.g. 3c8ff68d...

git checkout -b integration/sales-intelligence-20261209 "$BASE"
git merge --no-ff feat/sales-intelligence-s1 -m "merge(sales): integrate feat/sales-intelligence-s1 at RC $RC"
```

If merge conflicts: **do not** `git checkout --ours/theirs` whole files. Resolve per section below.

---

## Phase 3 — Conflict resolution requirements

| File / area | Rule |
|-------------|------|
| `payload/collections/SalesLeads.ts` | **Keep all** production fields (`internalPriority`, `founderMeetingState`, `proposalReadiness`, `location`, full status enum). **Add** RC `beforeChange`/`afterChange` hooks + `studioOperatorFieldAccess` on value fields. |
| `lib/sales/types.ts`, `pipeline-status.ts`, `workspace-stages.ts` | **Union** status values; map labels for founder + staff UIs. |
| `lib/staff/sales/data.ts` | Keep production lead-detail loading; keep RC scoping, identity guard, onboarding gate calls. |
| `lib/staff/sales/policy.ts` | Merge allowed statuses/actions from both sides. |
| `lib/staff/permissions.ts` | Union capabilities (upstream + BDC + club). |
| `components/admin/sales/*` (Leads, Pipeline, LeadDetail) | Keep production founder detail UX; align to merged schema. |
| `app/api/admin/sales/leads/route.ts` | Keep production behaviors; ensure eligibility hooks still apply on create. |
| `payload.config.ts` | **Union** all collections from both branches. |
| `migrations/index.ts` | Preserve **full upstream** migration list order; **append** three sales migrations after `20261203_staff_cash_disbursements` (see Phase 4). |
| `package.json` | Merge `scripts` objects manually (union verify:* entries). |
| Primal / calendar / payroll paths | **Do not delete**; fix imports only. |

After each conflicted file:

```bash
npx tsc --noEmit
```

---

## Phase 4 — Staging migration order

On **staging Neon** (never production until separate approval):

1. Branch from production snapshot or use `preview-kxd-os` policy.
2. Deploy integration branch to Vercel **preview** with staging `DATABASE_URI`.
3. Run migrations once, forward only:

```bash
cd "$WT"   # on integration branch
# Use staging credentials in shell only — never commit
npm run migrate:status
# Confirm pending includes ONLY new sales migrations not yet on staging:
#   20261203_sales_intelligence_s2_s3_radar
#   20261205_sales_stage_b_c_closure
#   20261209_sales_prospect_suppressions

KXD_CONFIRM_STAGING_MIGRATE=1 npm run migrate   # or project staging migrate script if defined
```

4. Verify registry contains sales entries **after** `20261203_staff_cash_disbursements` and **no duplicate** migration names.

---

## Phase 5 — Regression tests (integration branch)

**Executed 2026-12-09 (integration worktree):**

| Script | Result |
|--------|--------|
| `verify:commercial-workflow-e2e` | PASS (after cert sqlite seed) |
| `verify:sales-intelligence-s1-operational:cert` | PASS 12/12 |
| `verify:primal-strategic-agreement` | PASS 11/11 |
| `verify:staff-sales-phase1` | PASS (after RBAC + verifier reconciliation) |
| `verify:sales-intelligence-postgres-readiness` | PASS files; SKIP live staging (no URL) |
| `npx tsc --noEmit` | Not completed (CLI hang in agent env; run locally before PR) |
| Tyler `inspect-tyler-staff-documents-readonly` | BLOCKED (no `KXD_CONFIRM_PRODUCTION_READ=1` + production `DATABASE_URI`) |

Lightweight first (backup-friendly):

```bash
cd "$WT"
npm run verify:sales-stage-b-readiness
npm run verify:prospect-eligibility-guard
npm run verify:sales-incentive-integrity
npm run verify:sales-mobile-workflow
npm run verify:sales-intelligence-s1-privacy
npm run verify:staff-sales-financial-privacy
npm run verify:sales-intelligence-s1-operational:cert
npm run verify:commercial-workflow-e2e
npm run verify:sales-intelligence-postgres-readiness
```

Postgres readiness uses staging URL when env provided.

When backup complete / founder approves full cert:

```bash
npm run dev:isolated-sales   # PORT 3001 separate terminal
npm run verify:product-certification
```

**Primal / payroll (staging or preview URL):**

- Primal strategic agreement verifier from release docs (e.g. `verify:primal-strategic-agreement` if on integration branch)
- Manual smoke: calendar publish workflow for Primal portal
- Payroll: run wage-ledger verifiers only if merge touched `lib/staff/payroll*`

**Manual staff login QA (staging):**

| Persona | Checks |
|---------|--------|
| Founder | Sees pricing; `/admin/sales` lead detail; proposals |
| Tyler BDS | Own + assigned leads only; no `estimatedValue` in API |
| Cathy CDS | Mobile layout; tap-to-call; gated until documents complete |
| Teresa BDC | Comms workspace; same gates |
| Cross-staff | Cannot open another owner’s lead |
| Suppression | Cannot create prospect for built-in OTP / Cusick names |

---

## Phase 6 — Rollback strategy

| Layer | Rollback |
|-------|----------|
| **Git** | Do not force-push `main`. Revert merge commit on integration branch or abandon branch; RC unchanged at `$RC` / `$TAG`. |
| **Vercel** | Promote previous production deployment; discard failed preview. |
| **Neon staging** | Reset branch from parent or restore snapshot; **do not** run `down` migrations on production. |
| **Sales features** | Staff sales remains behind operational gate + role capabilities; worst case deny outbound via toggling staff roles (no data delete). |
| **RC preservation** | `git checkout feat/sales-intelligence-s1 && git reset --hard $RC` only in `.worktrees/feat-sales-intelligence-s1` if integration corrupts local work. |

---

## Phase 7 — Post-integration commercial activation (production gates separate)

Execute only after production migrate + deploy approval:

1. **Staff onboarding** — assign NDA + employment; countersign; verify gates.
2. **Lead ownership** — assign existing qualified `sales-leads` / promoted inbound (`assignedStaffUser` + assignment events).
3. **Qualified inventory** — founder promotes from internal scan + verified intake (below); target 30 (10 each).
4. **Live meetings** — enable `KXD_SALES_BOOKING_LIVE=1` + Google only when approved.
5. **Company email** — Workspace aliases / send-as (no personal forward).
6. **Founder closing** — proposals/pricing on `/admin/sales` only.
7. **Performance** — Sales Club ledger (nonfinancial points); no compensation accrual.

---

## Verified external prospect intake (pre-automation)

**Not a blocker for staff activation.** Use until permanent discovery automation ships.

### Mechanism (RC + minor integration add)

- **Founder-only** POST with required evidence (no auto-outreach):
  - Route: `POST /api/admin/sales/radar/intake` (staff with `staff.sales.manage`) **or** new founder-only `POST /api/admin/sales/verified-prospect-intake` (recommended at integration time).
- **Required fields:** `businessName`, `evidenceSummary`, `sourceUrls[]`, `contactVerificationStatus: "verified"`, optional email/website/phone, `serviceFit`, qualification notes.
- **Pipeline:** intake → `sales-radar-reviews` (`review-queue`) → founder promotes to `sales-leads` (promote API to build at integration) → eligibility + dedup + suppression → inbound assignment rotation.
- **Rules:** `evaluateProspectAcquisitionEligibility` before any `sales-leads` create; no fabrication; no bulk import without founder review.

### Operational workflow (no code)

1. Researcher (junior desk or staff) documents public source URL + contact evidence.
2. Founder submits intake or approves staff intake row.
3. Founder promotes to sales-lead and assigns owner.
4. Staff executes outreach in OS; founder schedules/prices/closes.

---

## Phase 8 — Production promotion (founder authorization only)

```bash
# Example — run only when explicitly authorized
# KXD_CONFIRM_PRODUCTION_MIGRATE=1 npm run migrate:production
# gh pr create / Vercel promote — per release process
```

**Do not run Phase 8 in this preparation window.**

---

## Document index

- Integration assessment: `docs/KXD-SALES-INTEGRATION-LAUNCH-READINESS-20261209.md`
- Staff matrix: `docs/KXD-SALES-STAFF-READINESS-MATRIX.md`
- Communication: `docs/KXD-SALES-COMMUNICATION-ARCHITECTURE.md`
- Discovery (internal scan): `docs/KXD-SALES-DISCOVERY-OPERATING-MODEL.md`