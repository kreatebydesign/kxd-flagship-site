# KXD OS Experience — Founder visual review packet (11 Dec 2026)

## Session state

| Item | Value |
|------|--------|
| Worktree | `.worktrees/kxd-os-experience-optimization-20261210` |
| Branch | `design/kxd-os-experience-optimization-20261210` |
| Founder verdict | **APPROVED for release preparation** (12 Dec 2026). P1 direction + automated certification accepted. **Local manual visual review waived**; final visual acceptance **in production** after integration promote. Obsidian sidebar direction **approved**. |
| Commits | `c27b9893` P1 → `c29314e0` scroll → `8c5daf45` evidence doc |
| Integration | See `docs/KXD-OS-EXPERIENCE-INTEGRATION-READINESS.md` |
| Local dev | **http://localhost:3014** (keep running for Matt) |
| LAN | http://192.168.1.199:3014 |

## Local login (Matt)

**Database:** Local SQLite only. No production merge or DB mutation from this branch.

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
| Finance overview | http://localhost:3014/admin/operations/accounts |
| Money Moves | http://localhost:3014/admin/operations/money-moves |
| Agreements | http://localhost:3014/admin/operations/commercial-agreements |
| Payroll | http://localhost:3014/admin/operations/staff/oversight#payroll-review |
| Team | http://localhost:3014/admin/operations/staff/oversight |
| Insights | http://localhost:3014/admin/operations/intelligence |
| Settings | http://localhost:3014/admin/operations/settings |

## Scroll correction (12 Dec 2026)

**Root cause:** Founder studio uses a **persistent** `OperationsShellFrame`; the scrolling element is `.kxd-os-app__main` (`overflow-y: auto`). Browser and layout scroll position were retained across route changes because the previous controller only ran on pathname change in `useEffect` (after paint), skipped the first load, and competed with `scrollIntoView` on Team/Payroll.

**Fix:** Central `lib/admin/founder-hybrid/workspace-scroll.ts` + `FounderWorkspaceScroll` on `ExecutiveWorkspaceShell` with `history.scrollRestoration = "manual"`, `useLayoutEffect`, double `requestAnimationFrame` settle, hash/`popstate` handling, and **explicit payroll hash** scroll inside the main pane (removed page-local `scrollIntoView`).

**Runtime evidence:**

```bash
npx tsx scripts/resolve-experience-qa-fixtures.ts
QA_BASE_URL=http://localhost:3014 npx tsx scripts/verify-founder-workspace-scroll.ts
```

26 navigation checks (13 routes × desktop/mobile): **all pass** (`scrollTop === 0` after hydration; payroll hash `scrollTop > 40`).

**Certification after scroll + fixture resolve:** `storage/perf/experience-certification-20261210/2026-12-12T01-59-12-968Z/after-scroll-correction/` — **56/56** manifest checks (strategic agreement contract **1** via `.payload/experience-qa-fixtures.json`).

**Payroll console noise (classified):** `scripts/investigate-payroll-console.ts` — single React warning tied to **Next.js devtools chunk in dev** (`next-devtools`), not founder product logic; no production impact expected.

## P1 completion (12 Dec 2026)

Coordinated design-system pass from `c46b54e5`:

| Area | Delivered |
|------|-----------|
| Global DS | Didot/display stack; 22px gold monogram (`KxdOsLogo` exec mark); gold primaries; founder tokens on `html.kxd-founder-hybrid-root` for portaled Work composer; finance notice component |
| Nav / chrome | Payroll header from hash; Money moves + Agreements headers; Insights duplicate intel removed; Team/Payroll quick actions off; exec logo sizing on Clients and all routes |
| Finance | Tracked vs verified MRR labels on Overview; `FounderFinanceDataNotice`; Money Moves + Agreements founder heroes; no fabricated reconciliation |
| Work | Composer gold submit + field styling via founder root hook |
| Payroll | Dedicated payroll mode styling; SQLite unavailable copy unchanged; no payroll engine changes |
| Certification | Desktop + mobile capture with money-moves + agreements routes |

**Representative screenshots (local, not in git):**

`storage/perf/experience-certification-20261210/2026-12-12T01-21-51-968Z/after-p1-completion/`

Suggested tiles for Matt (no need to re-shot every page):

- `clients__light__desktop.png`, `finance__light__desktop.png`, `money-moves__light__desktop.png`
- `payroll__light__desktop.png`, `work__light__desktop.png`, `today__light__desktop.png`
- `settings__light__mobile.png`, `insights__light__mobile.png`

## Verification (automated)

```bash
QA_BASE_URL=http://localhost:3014 npx tsx scripts/verify-founder-chrome-routes.ts
QA_BASE_URL=http://localhost:3014 npx tsx scripts/verify-team-oversight-browser.ts
QA_BASE_URL=http://localhost:3014 npx tsx scripts/verify-work-composer-founder.ts
KXD_CAPTURE_LABEL=after-p1-completion QA_BASE_URL=http://localhost:3014 npx tsx scripts/capture-experience-certification-phase2.ts
```

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | Pass |
| `npm run build` | Pass (12 Dec 2026) |
| Founder chrome smoke | 11 routes incl. payroll hash + money-moves + agreements; monogram 22px |
| Team oversight | Pass (SQLite payroll notice) |
| Work composer | Pass (gold submit `rgb(194, 170, 114)`) |
| Certification manifest | **56/56** after scroll + fixture resolve (`after-scroll-correction`; contract **1** in `.payload/experience-qa-fixtures.json`) |

**Minor watch:** intermittent React script-tag console error on payroll route during HMR; logged, not blocking smoke.

## Release preparation (not product blockers)

| Item | Type | Note |
|------|------|------|
| Integration merge | Engineering | 8 predicted conflicts with Sales PR **#152**; main merges clean; see integration readiness doc |
| Staff document auth | Security | PR **#155** merges clean into experience; ship to main before or with integration window |
| Primal $1,200 vs $24k agreement | Commercial ops | Out of scope; see `docs/KXD-OS-EXPERIENCE-QA-DATA-NOTES.md` |
| Payroll ledger | Capability | Postgres + `chore/payroll-release-20261201`; experience UI is presentation + SQLite guards only |
| Production visual | Process | Matt sign-off on **production** after integrated promote (local review waived) |

## Dependencies (holds)

No **independent** production deploy of this branch alone. No payroll engine or production DB mutations from experience workstream.

## Dev server

`npm run dev -- -p 3014` from experience worktree optional for integration spot-checks; not required for waived local visual review.