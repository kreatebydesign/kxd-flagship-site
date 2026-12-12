# KXD OS Experience — Founder visual review packet (11 Dec 2026)

## Session state

| Item | Value |
|------|--------|
| Worktree | `.worktrees/kxd-os-experience-optimization-20261210` |
| Branch | `design/kxd-os-experience-optimization-20261210` |
| Founder verdict | **NOT APPROVED** for production (Matt, 11 Dec). Obsidian sidebar direction **approved**. |
| Commits | through `8c68f529` + consolidated correction *(pending commit)* |
| Local dev | **http://localhost:3014** (keep running for Matt) |
| LAN | http://192.168.1.199:3014 |

## Local login (Matt)

**Database:** Local SQLite only (no `DATABASE_URL` / `DATABASE_URI` in `.env.local`). Shared via symlinks from primary.

**Do not commit or paste passwords.**

```bash
cd .worktrees/kxd-os-experience-optimization-20261210
KXD_REVIEW_BASE_URL=http://localhost:3014 npx tsx scripts/local-founder-review-access.ts
```

Sign in: **http://localhost:3014/admin/login**

## Matt review URLs

| Area | URL |
|------|-----|
| Today | http://localhost:3014/admin/operations/today |
| Work | http://localhost:3014/admin/work |
| Clients | http://localhost:3014/admin/operations/clients |
| Client workspace | http://localhost:3014/admin/operations/client-command/1 |
| Strategic agreement | http://localhost:3014/admin/operations/client-command/1/commercial/strategic-agreement/9 |
| Sales | http://localhost:3014/admin/sales |
| Finance | http://localhost:3014/admin/operations/accounts |
| Payroll | http://localhost:3014/admin/operations/staff/oversight#payroll-review |
| Team | http://localhost:3014/admin/operations/staff/oversight |
| Insights | http://localhost:3014/admin/operations/intelligence |
| Settings | http://localhost:3014/admin/operations/settings |

Founder workspace stays light-locked; **obsidian sidebar** on all persistent founder routes. Theme: Settings or system preference.

## Consolidated correction (Matt directive)

Shared-system pass addressing recurring defects (not one-off page patches):

| Area | Change |
|------|--------|
| Navigation + scroll | Section changes scroll `.kxd-os-app__main` to top; hash-aware Payroll vs Team; Money Moves nav id; finance subnav only when finance context active; removed redundant horizontal finance nav; normalized payroll hash hrefs |
| Global chrome | 22px monogram; sticky header + scroll padding; gold primaries in hybrid shell; composer founder styling |
| Today | Coming up row ellipsis / min-width; tighter panels |
| Work | “Work queue” title (not Today greeting) |
| Payroll | `#payroll-review` anchor + Payroll hero under Finance when hash active; SQLite notice unchanged |

**Open P1:** Clients portfolio + logo QA, Sales density, Finance subpage heroes + MRR source labels, Create Work fixture QA, mobile pass, Sales PR #152 reconciliation note only.

## Commits (verified)

### `a24409c0` — Team blockers

- React 19 theme boot via `next/script` `beforeInteractive`
- Obsidian sidebar `!important` under shell polish
- SQLite payroll guards (`isPayloadPostgresConfigured`) + Team notice
- Staff oversight in persistent founder chrome
- `scripts/verify-team-oversight-browser.ts`

### Founder corrective pass (same branch)

Centralized chrome and copy (no payroll engine changes):

| Area | Change |
|------|--------|
| Global | Executive header titles from founder rail (Clients, Finance, Insights, Settings, Team); quick-action grid off on all persistent founder routes; gold tokens `#C2AA72` |
| Today | Time-aware posture; calendar-unavailable vs open-day copy; momentum line does not imply all-clear when signal is thin |
| Work | Wider desktop column (`72rem`); prominent **Create work** in hero |
| Finance | Overview hero + horizontal Finance subnav; no quick actions |
| Insights | Page hero; health-score dependency note; Platform Status card padding/rows; no quick actions |
| Settings | Dedicated preferences panel; header **Settings**; no quick actions |
| Team | Unchanged from `a24409c0` + payroll Postgres dependency |

## Authenticated browser certification

```bash
QA_BASE_URL=http://localhost:3014 npx tsx scripts/verify-team-oversight-browser.ts
QA_BASE_URL=http://localhost:3014 npx tsx scripts/verify-founder-chrome-routes.ts
```

**`verify-founder-chrome-routes` (11 Dec PM):** 8/8 routes HTTP 200, correct header label, `quickActions=0`, sidebar `rgb(12, 11, 10)`, no script-tag console error.

**PNG re-capture (after):** `storage/perf/experience-certification-20261210/2026-12-12T00-39-47-173Z/after-founder-corrective-pass/` (48 PNGs) + `manifest.json`.

**Before (Phase 2):** `.../2026-12-11T23-53-53-299Z/after-p0-phase2/`

Automated manifest: **34/48** checks passed. Expected failures: strategic agreement fixture/breadcrumbs locally; Insights desktop DOM still counts hidden intel node; staff-home is not founder chrome. Founder primary routes passed quick-action and header checks.

## Dependencies (unchanged holds)

| Item | Note |
|------|------|
| Payroll ledger | Postgres + `chore/payroll-release-20261201` integration |
| Primal $1,200 vs $24k agreement | Reconcile outside this branch — see `docs/KXD-OS-EXPERIENCE-QA-DATA-NOTES.md` |
| Sales PR #152 | No duplication; experience branch only |
| Production / merge | After founder sign-off |

## Remaining (P1, not blocking chrome)

1. Sales pipeline density / Research Desk spacing (presentation only, no PR #152 features).
2. Clients portfolio card hierarchy and health presentation polish.
3. Money Moves + Agreements pages: Finance subnav + hero parity with Overview.
4. Mobile spot-check of Finance subnav and Insights grid on Matt’s device.
5. Typography roll-forward of `experience-composition.css` primitives on legacy markup.

## Dev server

`npm run dev -- -p 3014` from experience worktree. Keep running until review completes.