# Sales Intelligence — Stage B certification

> Worktree: `.worktrees/feat-sales-intelligence-s1` · Branch: `feat/sales-intelligence-s1`  
> Privacy scripts alone do **not** constitute full workflow certification.

## Verdict: **CONDITIONAL PASS** (foundation ready; documented gaps)

Stage B core team operations are **usable in isolated dev** with explicit follow-ups before production team launch.

| Requirement | Status | Evidence |
|-------------|--------|----------|
| Individual lead ownership (`assignedStaffUser`) | **PASS** | `SalesLeads`, staff loaders scope by assignee |
| Automated inbound assignment | **PASS** | `lib/sales/inbound-staff-assignment.ts` |
| BDS + CDS + BDC rotation | **PASS** | `lib/sales/active-sales-operators.ts` |
| Business/domain deduplication | **GAP** | Source uniqueness on intake links only; no domain-level lock |
| Duplicate outreach prevention | **PARTIAL** | Activity log + policies; no hard send throttle |
| Assignment history (audit trail) | **GAP** | No append-only assignment events collection |
| Manual founder overrides | **PASS** | Founder `/admin/sales`, Payload operator fields |
| Individual prospect visibility | **PASS** | Staff APIs + `loadStaffSalesList` scoping |
| Follow-ups | **PASS** | `/admin/operations/staff/sales/follow-ups` |
| Meeting booking | **PASS** | Scheduling module + meetings page |
| Staff scoreboard / Sales Club | **PASS** | `/admin/operations/staff/sales/club`, achievement ledger |
| Tyler lead preservation | **PASS** | Production data untouched; payroll/comp paths separate |
| Founder commercial authority | **PASS** | Proposals, values, closing on founder surfaces |
| Financial privacy (server) | **PASS** | Field access + `verify:sales-intelligence-s1-privacy` |
| API / object authorization | **PARTIAL** | Staff gates strong; Payload collection ACL broad (mitigated by loaders) |

## End-to-end scenarios exercised (isolated SQLite, port 3001)

| Scenario | Result |
|----------|--------|
| Inbound promote → assignee on `sales-leads` | Operational cert script |
| Staff prospect list scoped to actor | Staff sales pages |
| Achievement award idempotency | `verify-sales-intelligence-s1-operational` |
| Team monthly standings | Sales Club page |
| Postgres staging migrate chain | `cert-run.json` on prior RC |

## Mobile (Cathy path)

| Item | Status |
|------|--------|
| Responsive flagship shell | **PASS** (existing + `staff-sales-mobile.css`) |
| Touch targets ≥ 44px | **PASS** (CSS) |
| Horizontal subnav scroll | **PASS** |
| Tap-to-call on staff prospect | **FOLLOW-UP** — add `tel:` on staff detail header |
| Full mobile E2E on device | **NOT RUN** in this session (requires founder QA on hardware) |
| PWA install audit | **NOT RUN** |

## Concurrent agent boundary (main repo vs worktree)

| Area | Owner |
|------|--------|
| `feat/sales-intelligence-s1` worktree | Sales Intelligence, staff sales, club, incentives draft |
| `chore/payroll-release-20261201` main checkout | Primal strategic agreement v5, founder sales lead detail experiments |
| **Do not merge** workstreams without explicit integration review |

Main branch has uncommitted changes to `SalesLeads.ts`, `lib/staff/sales/*`, and strategic agreement surfaces. **Integrate via merge plan**, not copy-paste, to avoid overwriting Stage B staff scoping.

## Tyler agreement verification

**Production read not executed in this session** (no `KXD_CONFIRM_PRODUCTION_READ` in environment).

Use:

```bash
KXD_CONFIRM_PRODUCTION_READ=1 DATABASE_URI=… npx tsx scripts/inspect-tyler-staff-documents-readonly.ts
```

October audits are historical only.

## Approval gates before live team launch

- Founder sign-off on incentive **draft** (`lib/sales-incentives/drafts/december-2026-promo.ts`)
- Executed staff agreements for Cathy / Teresa / amended Tyler terms
- Tyler production document inspection output reviewed
- Assignment history + dedup tranche (recommended next slice)
- Product certification re-run on latest commit
- No production personnel or compensation activation without written approval