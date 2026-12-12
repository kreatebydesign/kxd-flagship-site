# Sales integration & launch readiness (2026-12-09)

**Verified RC:** `4c84d6e5c737cf578cdf94bc07419d609f9098d9`  
**Recovery tag:** `rc/kxd-os-sales-intelligence-20261209` (annotated, local)  
**Branch / worktree:** `feat/sales-intelligence-s1` · `.worktrees/feat-sales-intelligence-s1`  
**Production reference:** `3c8ff68d3a785c2b3500eebbf63dff3711557fea` (`origin/main`)  
**Divergence:** 38 sales commits ahead · 17 upstream commits behind (post-fetch)

**Integration (isolated):** branch `integration/sales-intelligence-20261209` @ merge `99f33347` on base `3c8ff68d`. RC `4c84d6e5` and tag unchanged. **Production merge/deploy still gated.**

---

## 1. RC recovery reference

| Item | Value |
|------|--------|
| Immutable pointer | `git show 4c84d6e5` or `git checkout rc/kxd-os-sales-intelligence-20261209` |
| Prior tags (historical) | `rc/kxd-os-sales-intelligence-s1-20261205-final`, etc. |
| Isolated dev | `PORT=3001` · `npm run dev:isolated-sales` |
| Cert DB | `storage/qa/sales-intelligence-cert.sqlite` |
| Verified chain | `verify:commercial-workflow-e2e` pass @ `4c84d6e5` |
| Not in RC commit | `docs/generated/*`, QA PNG, `storage/staff-documents/` (regenerate only) |

No force-push, branch delete, or primary-checkout changes.

---

## 2. Integration plan (prepare only)

### 2.1 Integration branch strategy

1. Wait for Primal agent sign-off on `origin/main` state.
2. Create `integration/sales-intelligence-20261209` from **`3c8ff68d`** (not from stale payroll checkout).
3. Merge `feat/sales-intelligence-s1` (or rebase sales onto integration base if founder prefers linear history).
4. Resolve conflicts file-by-file using rules below (never wholesale “ours/theirs”).
5. Staging Neon migrate full registry → commercial E2E → targeted Primal/payroll smoke → product cert on **3001**.

### 2.2 Upstream 17 commits (themes)

| Commits | Theme | Integration note |
|---------|--------|------------------|
| `3c8ff68d`, `dede9039`, `665feaf6` | Primal calendar / portal publish | No sales file overlap; regression-test calendar publish after merge |
| `9c70a81c` … `927e5b42` | Primal strategic V5.8 | Isolated to agreement/legal/PDF; do not drop sales migrations |
| `f262f7fd` | Founder lead detail + pipeline | **Merge with sales** — see SalesLeads |
| `aaa622e0`, `8e67ab6a`, docs | Primal docs + design capture | Keep upstream |
| `a8b663ef`, `d2bad7ea`, `16e668fc`… | Local admin, handoff, credentials | Keep upstream |
| Payroll path in checkpoint | Wage ledger context | Sales branch has SQLite payroll guards in cert; keep both |

### 2.3 Sales 38 commits (themes)

S1 foundations → product shell / Today+Sales → certification harness → team scoreboard / BDC → Stage B/C + suppression + discovery @ `4c84d6e5`.

### 2.4 Reconciliation by surface

#### SalesLeads collection + hooks

| Source | Must preserve |
|--------|----------------|
| **Production (`f262f7fd`)** | `internalPriority`, `founderMeetingState`, `proposalReadiness`, `location`, expanded status values (`qualified`, `meeting-scheduled`, `follow-up`, etc.), founder lead detail fields |
| **Sales RC** | `beforeChange` prospect eligibility hook, `afterChange` assignment history, `studioOperatorFieldAccess` on value/probability fields, staff assignment fields |

**Strategy:** Start from **production** `SalesLeads.ts` field list; **add** RC hooks and operator field access without removing upstream fields. Unify status enums in `lib/sales/types.ts` + `pipeline-status.ts` + `workspace-stages.ts` so founder detail UI and staff loaders agree. Map legacy DB values if labels differ.

#### Staff sales loaders (`lib/staff/sales/data.ts`)

| Source | Must preserve |
|--------|----------------|
| **Production** | Lead detail loader paths used by founder UI |
| **Sales RC** | `evaluateStaffProspectIdentity`, operational gates, projection/scoping |

**Strategy:** Compose loaders — founder routes call shared `load-lead-detail`; staff APIs keep scoping + identity + eligibility calls.

#### RBAC (`lib/staff/permissions.ts`)

**Strategy:** Union capabilities: upstream sales read tweaks + RC `business_development_coordinator`, sales club, `staff.sales.manage` rules. Re-run `verify:staff-sales-phase1` and `verify:sales-intelligence-s1-privacy`.

#### Founder pipeline UI

Files: `SalesLeadDetailScreen.tsx`, `LeadsScreen.tsx`, `PipelineScreen.tsx`, `founder-hybrid.css`.

**Strategy:** Keep upstream founder detail screens; ensure new status labels and meeting/proposal fields render; staff product shell unchanged.

#### `payload.config.ts`

**Strategy:** Union collection registration: upstream set ∪ `SalesMeetingBookings`, `SalesAchievementEvents`, `SalesRadarReviews`, `SalesLeadAssignmentEvents`, `SalesProspectSuppressions`, catalog collections.

#### Migration registry

**Strategy:** In `migrations/index.ts`, keep **full upstream order** through `20261203_staff_cash_disbursements`, then append sales-only:

1. `20261203_sales_intelligence_s2_s3_radar`
2. `20261205_sales_stage_b_c_closure`
3. `20261209_sales_prospect_suppressions`

Never duplicate migration names. Staging: one forward migrate from production baseline.

#### Commercial workflow + pricing privacy

Run post-merge: `verify:commercial-workflow-e2e`, `verify:staff-sales-financial-privacy`, `verify:prospect-eligibility-guard`. Confirm staff cannot read `estimatedValue` / proposals.

#### Payroll

Sales cert added SQLite payroll guards; upstream has wage ledger releases. **Strategy:** Keep upstream payroll migrations and scripts; re-run payroll-related verifiers only if integration touches `lib/staff/payroll*`.

#### Primal strategic + calendar

No code deletion from Primal paths. After merge: `verify:primal-strategic-agreement` (or release package script), manual calendar publish smoke on staging.

---

## 3. Production staff activation (exact steps)

### All three (Tyler BDS, Cathy CDS, Teresa BDC)

1. Confirm `users` rows, `staffRole`, `staffOnboardingCompletedAt` in **production** Payload (read-only).
2. Confirm `staff.sales.manage` capability for active inbound roles only (Kyle excluded).
3. Assign staff documents in `/admin/operations/staff/oversight/documents`:
   - `confidentiality-nda`
   - `employment-agreement`
4. Staff sign → founder countersign where dual-signature applies.
5. Verify `sales-operational-gate` lifts (sales pages + create/outreach APIs).
6. Assign 10 qualified prospects each (`assignedStaffUser`); history via `sales-lead-assignment-events`.

### Tyler

- Run read-only: `KXD_CONFIRM_PRODUCTION_READ=1` + production `DATABASE_URI` → `scripts/inspect-tyler-staff-documents-readonly.ts`
- Preserve executed compensation; do not activate December draft.

### Cathy

- Hardware QA: mobile follow-ups, tap-to-call (`staff-sales-mobile.css`).
- My earnings shows draft template only — no accrual.

### Teresa

- BDC communication-first workspace; same document gate.

### Company email

- **Tyler:** preserve existing branded mailbox (Workspace).
- **Cathy / Teresa:** provision aliases or delegated send-as per communication architecture; no forward to personal inboxes.

---

## 4. External prospect discovery (minimum viable, no new subscriptions)

### Current gap

Internal `scanDiscoverableProspects` only surfaces existing Payload rows — not net-new cold prospects.

### Existing free infrastructure (no new paid SKUs)

| Source | Mechanism | Net-new? |
|--------|-----------|----------|
| Public website audit / contact forms | Visitor supplies URL + email → `website-audits` / inquiries | Yes (inbound) |
| Research desk | Junior creator shift → `research-leads` | Yes (human-verified) |
| Start Project / contact | Auto-promote eligible inbound | Yes |
| SEO footholds | Organic traffic (content already in repo) | Indirect |

**No in-repo:** Firecrawl, Apollo, Hunter, or paid radar providers. Cursor Firecrawl MCP is **not** wired to KXD OS runtime.

### Minimum engineering slice (post-integration, pre-outreach)

1. **Daily cron (founder-approved):** `discovery/scan` + alert founder count of unpromoted inbound/audits/research (read-only).
2. **Radar promote API:** founder approves row → `sales-leads` with eligibility + dedup + assignment (extends internal MVP).
3. **Research desk SLA:** operational playbook for junior creators (public sources only; log `sourceUrls` on radar/research).
4. **Optional CSV import (founder-only):** one-time verified list → `sales-radar-reviews` with `contactVerificationStatus` ≠ verified until confirmed — no auto-outreach.

**Contact verification:** manual checkbox + evidence fields; no fabricated emails.

**Cost:** $0 additional subscriptions if limited to inbound + human research + existing Workspace.

---

## 5. Communication implementation requirements

See `docs/KXD-SALES-COMMUNICATION-ARCHITECTURE.md`.

**Implementation checklist (after founder approval):**

1. Workspace: aliases `cathy@`, `teresa@` (or `sales+role@`) with send-as delegation; **do not** forward to personal Gmail.
2. KXD OS: outbound API route with per-staff permission; store `threadId`; founder oversight UI.
3. Mock transport in dev; OAuth + domain-wide delegation in production.
4. Legal: message retention policy.

**No purchase/OAuth in this phase.**

---

## 6. Staging migration & regression plan

**When backup completes / Primal gate clears:**

| Phase | Action |
|-------|--------|
| Migrate | Staging Neon full forward migrate from production snapshot |
| Sales | `verify:commercial-workflow-e2e` |
| Privacy | `verify:sales-intelligence-s1-privacy`, `verify:staff-sales-financial-privacy`, `verify:prospect-eligibility-guard` |
| Staff login | Founder + BDS/CDS/BDC personas: list scope, cross-assign block, suppression (OTP names) |
| Meetings | Simulated booking default; optional test provider |
| Primal | Strategic agreement verifier + calendar publish smoke |
| Payroll | Spot-check wage ledger read paths if integration touched shared staff code |
| Full | `dev:isolated-sales` + `verify:product-certification` (defer during backup) |

---

## 7. Launch readiness summary

| Category | Blocker |
|----------|---------|
| **Integration** | Primal agent completion; 17-commit merge with SalesLeads/RBAC reconciliation |
| **Certification** | Full product cert on integrated SHA |
| **Staff** | Production NDAs/employment executed; Tyler inspect; hardware mobile QA |
| **Discovery** | External net-new requires inbound + research desk ops (and optional radar promote API) |
| **Email** | Workspace aliases + OS send layer (founder approval) |
| **Compensation** | Written approval before any draft presentation/accrual |

### Founder decisions required

1. Approve integration window after Primal release confirmation
2. Approve Workspace alias/delegation model for Cathy/Teresa
3. Approve December incentive **draft** display only (or withhold)
4. Approve staging → production migrate + deploy
5. Approve daily discovery cron (read-only) and research desk resourcing

### Shortest safe path to qualified meetings

1. Complete Primal upstream → integrate sales @ `3c8ff68d` + `4c84d6e5`
2. Staging migrate + commercial E2E + staff login QA
3. Production migrate/deploy (founder authorized)
4. Execute staff document gates → assign 30 prospects from production scan + promote inbound
5. Staff book founder meetings (simulated → live Google when approved)

No deployment, production mutation, outreach, or compensation activation in this preparation phase.