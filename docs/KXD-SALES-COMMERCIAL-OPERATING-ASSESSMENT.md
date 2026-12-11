# KXD Sales & Commercial Operating System — Evidence-based assessment

> Repository: `kxd-os-primary` · Worktree: `.worktrees/feat-sales-intelligence-s1` · Branch: `feat/sales-intelligence-s1`  
> Certified foundation: `897cb5ae` / `rc/kxd-os-sales-intelligence-s1-20261205-final` (`cert-run.json` pass).  
> Isolated dev: port **3001**. Primal Strategic Agreement workstream on main **:3000** — not merged.

## 1. What already exists

### Sales Intelligence S1 (shipped on branch)

| Capability | Location | Notes |
|------------|----------|--------|
| Central opportunities | `sales-leads`, `research-leads`, inbound promotion | Status pipeline, sources, staff assignment fields |
| Staff sales UX | `/admin/operations/staff/sales/*` | Home, follow-ups, meetings, earnings (scoped), performance |
| Founder sales UX | `/admin/sales/*` | Leads, discover/radar, meeting prep, proposals entry |
| Inbound assignment | `lib/sales/inbound-staff-assignment*.ts` | Fair distribution among eligible BDS/CDS |
| Achievement ledger | `sales-achievement-events`, `lib/sales-intelligence/performance/` | Nonfinancial scoreboard points |
| Meeting booking | `lib/sales-intelligence/scheduling/` | Test + Google providers; founder availability |
| Radar / manual intake | `lib/sales-intelligence/radar/` | Staff discover path |
| Executive meeting brief | `lib/sales-intelligence/executive/meeting-brief.ts` | Founder prep support |
| Financial privacy gates | `studioOperatorFieldAccess` on value fields; `lib/staff/sales/*` | Staff cannot patch probability/value; automated privacy scripts |
| Partner referrals | `partner-referrals`, portal partner flows | Attribution on `sales-leads` |
| Certifier chain | `npm run verify:product-certification` | 187/187 routes, staging Postgres |

### Commercial stack (reuse, not duplicate)

| System | Location |
|--------|----------|
| Proposals & lifecycle | `lib/proposal-lifecycle/`, `/admin/sales/proposals`, public `/proposal/[token]` |
| Agreements & contracts | Client command, commercial agreements, staff documents, signatures |
| Stripe | Commercial lifecycle webhooks, proposal checkout paths |
| Payroll / staff comp | `lib/staff/payroll*` (separate from scoreboard points) |
| CES / portal | `/portal/*` connected workspace |
| Design system | `design-system/os/flagship/`, `design-system/khig/` (gold `#C2AA72`) |

### Organization model

- `Users.staffRole`: BDS, CDS, operations roles (deny-by-default capabilities in `lib/staff/permissions.ts`).
- Kyle-style exclusion: anyone **without** `staff.sales.manage` or outside BDS/CDS roles does not auto-assign or scoreboard.
- Teresa-style referral path: partner portal (`/portal/partner/*`) distinct from assigned prospecting quotas.

## 2. What is incomplete

| Area | Gap |
|------|-----|
| **Team scoreboard UI** | Ledger supported team rollup; UI now wires shared rankings (this slice). |
| **Domain / business dedup** | No dedicated dedup engine or outreach lock across domains (relationship-level uniqueness partial via source relationships). |
| **Ownership history** | Assignment fields exist; no append-only ownership audit collection. |
| **Founder Commercial Studio** | No versioned service catalog + engagement composer UI. |
| **Dynamic service catalog** | No `service-catalog` collection with draft/pilot/active lifecycle. |
| **KXD Mail** | No in-app communications module; no Gmail API abstraction in repo (calendar OAuth exists under `/api/admin/calendar/*`). |
| **Brand document registry** | KHIG tokens + flagship CSS; no centralized template registry for all PDF/email types. |
| **Recurring revenue intelligence** | Platform economics snapshots exist; not wired to sales renewal workflows. |
| **Campaign entity** | Holiday promo not modeled as optional campaign overlay on evergreen pipeline. |
| **Meeting attendance automation** | Achievement hooks exist; production Google attendance verification is partial. |
| **CDS in inbound rotation** | Policy updated in code to include CDS with BDS (this slice). |

## 3. What to reuse

- **Payload collections** for leads, activities, bookings, achievements, proposals, contracts.
- **Staff capability model** for every new sales surface.
- **Existing proposal builder + PDF** pipelines for client-facing documents.
- **Product certification harness** for regression on each stage.
- **Isolated SQLite worktree** for safe sales-team QA (`storage/qa/sales-intelligence-s1.sqlite`).
- **Scoreboard ledger** for leaderboard (never payroll amounts).

## 4. Security and architectural risks

| Risk | Mitigation |
|------|------------|
| `sales-leads` Payload access is `isAuthenticated` | Staff UI must continue to use scoped loaders; APIs must enforce `staff.sales.*` and object-level ownership. |
| Future mail module | Must not expose founder inbox; server-side send-as only; no shared passwords. |
| Service catalog pricing | Founder-only fields; never serialize to staff or portal JSON. |
| AI reply drafts (future) | Advisory only; no auto-send; strip financial context from staff-visible prompts. |
| Duplicate intelligence | Do not add parallel CRM; extend `sales-leads` + Brain adapters. |

## 5. Sales-team onboarding readiness

| Person | Readiness |
|--------|-----------|
| Tyler (BDS) | Staff sales surfaces certified; isolated dev users via `seed:sales-intelligence-dev`. |
| Cathy (CDS) | Role + capabilities defined; included in inbound eligibility (code). |
| Teresa | Partner/referral path exists; full staff sales assignment requires classification + terms (not auto-enabled). |
| Kyle | Excluded from auto-assignment/scoreboard unless given BDS/CDS + `staff.sales.manage` (intentionally withheld). |
| Matt | Founder `/admin/sales` + Commercial Studio **not yet built**; proposals/agreements operational separately. |

**Launch gate:** merge + production migrate review; founder sign-off on comp documents; no DNS/mail changes without approval.

## 6. Recommended implementation sequence

Aligns with executive Stages A–G:

1. **A (done)** — Certify Sales Intelligence foundation on worktree.
2. **B (in progress)** — Team ownership, scoreboard, CDS assignment, meeting workflow hardening, leaderboard QA.
3. **C** — Brand template registry + service catalog schema (draft-only defaults).
4. **D** — Founder Commercial Studio (engagement composer on catalog).
5. **E** — Deeper proposal/agreement/payment/onboarding unification from studio engagements.
6. **F** — KXD Mail architecture doc + costed options; implementation only after approval (no MX/OAuth/DNS).
7. **G** — Renewal/expansion opportunities + advisory automation.

## 7. Email infrastructure options (estimate; verify against live Workspace plan)

**No credentials inspected.** Options for founder decision:

| Option | Pattern | Est. monthly (USD) | Notes |
|--------|---------|-------------------|--------|
| **A. Workspace users** | tyler@, cathy@, teresa@ as licensed users | ~$7–14 × users + Matt | Google often requires licensed user to send as `@domain`; check anti-abuse terms. |
| **B. Sales group + send-as** | `sales@` group, delegated send-as with audit via API | 1–3 licenses + API project | Staff never get mailbox password; KXD OS sends via service account (Workspace admin setup). |
| **C. Hybrid** | Workspace for founder; **Resend** (or similar) for outbound sales with verified domain | Resend ~$20/mo starter + domain verification | Good for transactional; marketing/prospecting needs AUP review; inbound may still need Google. |
| **D. Full Google API inbox** | Shared `sales@` + Gmail API sync per thread | Similar to B + eng effort | Matches directive; highest build cost; best ownership story. |

**Dev:** mock transport + fixture threads (required before any live send).

**Approval gates:** DNS/MX, OAuth consent, billing, production credentials.

## 8. Brand assets and templates

| Asset | Status |
|-------|--------|
| KXD gold tokens | `design-system/khig/tokens/colors.ts` (`#C2AA72`) |
| Flagship monogram stroke | `design-system/os/flagship/kxd-flagship-tokens.css` |
| Signature experience spec | `design-system/ces/KXD-SIGNATURE-EXPERIENCE.md` |
| Proposal PDFs | Existing proposal builder / editorial polish scripts |
| Staff document templates | `lib/staff-documents/` operator templates |
| **Gap** | Single registry linking logo SVG master, cover layouts, and clause libraries for all doc types |

| Approved logo files | `public/media/brand/kxd-logo.svg`, `public/migrated-assets/brand/kxd-logo-transparent.png` |

Confirm vector master quality before print-grade PDFs; do not substitute text logos.

## 9. Highest-value immediate slice (executed)

**Stage B — active organization + team scoreboard**

- `lib/sales/active-sales-operators.ts` — canonical eligibility (BDS + CDS, onboarded, `staff.sales.manage`).
- Inbound assignment includes **Client Development** alongside BDS.
- `loadActiveTeamSalesScoreboard()` + staff performance UI — meetings booked/held/won + points, no compensation.

## 10. Changes this session, tests, approval gates

### Code touched

- `lib/sales/active-sales-operators.ts` (new)
- `lib/sales/inbound-staff-assignment.ts`
- `lib/sales-intelligence/performance/ledger.ts`
- `app/admin/operations/staff/sales/performance/page.tsx`
- `components/admin/operations/staff/StaffSalesPerformanceScreen.tsx`
- `components/admin/operations/staff/StaffSalesFlagshipPerformance.tsx`

### Tests to run before merge

- `npx tsc --noEmit`
- `npm run verify:sales-intelligence-s1-privacy`
- `npm run verify:staff-sales-financial-privacy`
- `npm run verify:product-certification` (with isolated dev on 3001 + staging env)

### Approval gates (unchanged)

- No push/merge/deploy/production DB/DNS/email billing without founder authorization.
- No invented catalog prices or compensation policies.
- Primal workstream isolation on port 3000.

---

*Next slice:* ownership history events on assignment change + domain dedup guard on promote (additive Payload collection).