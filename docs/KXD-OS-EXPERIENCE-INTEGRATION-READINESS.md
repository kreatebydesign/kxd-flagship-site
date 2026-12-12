# KXD OS Experience — Integration readiness (12 Dec 2026)

Matt accepted P1 design direction and automated certification. Local manual visual review is **waived**. Final visual acceptance is **in production** after controlled integration. **No independent production deploy** of the experience branch alone.

## Branch state

| Item | Value |
|------|--------|
| Branch | `design/kxd-os-experience-optimization-20261210` |
| HEAD | `8c5daf45` (scroll evidence doc); functional scroll at `c29314e0`; P1 at `c27b9893` |
| vs `origin/main` | **11 commits ahead**, **12 commits behind** (merge-base `5279663d`) |
| Merge `origin/main` → experience (dry-run) | **Clean** (no conflicts) |
| Certified artifacts | Scroll 26/26; capture manifest **56/56** (`after-scroll-correction`); build + `tsc` pass on branch |

### Experience commits (ahead of main)

Ordered oldest → newest:

1. `91a87945` P0 founder readability, chrome, agreement layout  
2. `bc76e951` Phase 2 nav, composition, certification  
3. `a24409c0` Team theme boot, obsidian rail, SQLite payroll guards  
4. `61a4cbda` Founder corrective pass  
5. `a0dd2c53` Review packet (corrective)  
6. `8c68f529` Today payroll pulse SQLite guard  
7. `c46b54e5` Nav scroll, payroll context, hybrid chrome  
8. `c27b9893` **P1** founder DS, finance labels, certification  
9. `b8bf64dc` Doc: P1 SHA  
10. `c29314e0` **Central workspace scroll restoration**  
11. `8c5daf45` Doc: scroll evidence  

### Main commits not on experience (integration prerequisite)

Calendar + Primal portal bridge (#151), Eastern filters (#149), Primal exchange cookies, strategic agreement HTML table (#154), Primal management preview fixtures, unified client auth HMAC exchange, Radical Cup / venues. Experience **must** absorb these before production so founder chrome sits on current Primal/portal behavior.

---

## Cross-workstream matrix

| Workstream | Branch / PR | Overlap with experience | Dry-merge into experience | Risk |
|------------|-------------|-------------------------|---------------------------|------|
| **Mainline** | `origin/main` | Agreement CSS (auto-merged) | **Clean** | Low: merge first |
| **Sales Intelligence** | PR **#152** `integration/sales-intelligence-20261209` | Layouts, founder hybrid shell, nav, `connect/db` | **8 content conflicts** | **High**: integration rehearsal required |
| **Staff document auth (P0)** | PR **#155** `fix/staff-document-auth-p0-20261211` | API routes + `lib/admin/auth.ts` only | **Clean** | Low: orthogonal to chrome |
| **Payroll release** | `chore/payroll-release-20261201` | `staff-pay/*`, Today pulse (experience adds guards only) | **Already up to date** vs experience ancestry | Medium: **Postgres** + ledger required for live payroll; experience keeps SQLite unavailable UI |
| **Primal** | On **main** (#151, #154, portal exchange) | Client-command / agreement **presentation** only | Via **main** merge | Data: $1,200 vs $24k reconciliation **out of scope** for experience (see QA notes) |

---

## Predicted merge conflicts (Experience + Sales #152)

Rehearsed: `git merge origin/integration/sales-intelligence-20261209` into experience HEAD.

| File | Resolution principle |
|------|----------------------|
| `app/admin/operations/layout.tsx` | Keep **main/sales auth and staff route behavior**; preserve experience **founder hybrid** wiring and `html.kxd-founder-hybrid-root` |
| `app/admin/sales/layout.tsx` | Sales Intelligence **route structure** + experience **founder shell** / scroll container |
| `app/admin/work/layout.tsx` | Same: sales/work integration + `FounderWorkspaceScroll` on executive shell |
| `components/admin/founder-hybrid/FounderHybridSidebarNav.tsx` | Union nav items: sales staff routes (PR 152) + experience labels/active state |
| `components/admin/operations/shared/OperationsShell.tsx` | Sales studio chrome hooks + experience scroll **not** duplicated on OperationsShell (lives on `ExecutiveWorkspaceShell`) |
| `design-system/os/styles/founder-hybrid.css` | Merge token blocks; **preserve** gold primary, monogram 22px, composer/dialog overrides |
| `lib/admin/operations-nav-active.ts` | Combine active-path rules for new sales/staff subtrees |
| `lib/connect/db.ts` | Take sales changes; re-apply experience **SQLite dev** guard if present |

`components/admin/work/WorkPlanningClient.tsx` and agreement CSS **auto-merge** in rehearsal.

**Preserve without regression:** `lib/admin/founder-hybrid/workspace-scroll.ts`, `FounderWorkspaceScroll.tsx`, `ExecutiveWorkspaceShell.tsx`, `executive-header.ts` (payroll hash), `workspace-scroll` certification script.

---

## Dependencies and sequencing

### Logical order (recommended)

```text
1. main ← PR #155 (staff document auth P0)     [security; no UI conflict]
2. main ← remaining mainline PRs as already queued
3. Integration branch ← merge origin/main
4. Integration branch ← merge PR #152 (resolve 8 conflicts per table)
5. Integration branch ← merge design/kxd-os-experience-optimization-20261210
   OR: merge experience into step 3 branch before step 4 if sales branch was cut pre-experience
6. Payroll engine: main ← chore/payroll-release-20261201 when Postgres + ops sign-off
   (can ship before or after step 5 if founder payroll **presentation** already merged;
    ledger truth remains Postgres-gated)
7. Single production promote of **integration** artifact — Matt visual sign-off in prod
```

### Why staff auth before sales/experience

PR #155 touches only API auth propagation. It does not fight founder CSS. Shipping it early closes P0 signing/ack security without waiting on visual integration.

### Why main before experience + sales

Experience is 12 commits behind Primal portal/auth and agreement rendering fixes. Merging main into the integration branch avoids shipping founder chrome on stale portal behavior.

### Why sales before or joint with experience

Sales #152 and experience **both** edit the same shell files. One integration merge commit (or a dedicated `integration/kxd-os-dec-2026-release` branch) is required. Do **not** merge experience to main first without reconciling #152 (duplicate or dropped sales routes).

### Payroll

Experience branch: **no payroll engine**, no Postgres migrations, no ledger mutations. Only:

- Payroll **hash** header and scroll behavior  
- Team oversight **mode** styling and SQLite unavailable copy  
- Today pulse **guards** when no ledger workspace  

Full payroll: `chore/payroll-release-20261201` + production Postgres. Treat as **parallel capability** until ledger is live.

### Primal

Commercial agreement amount mismatch and certification client data are **operational/data**, not experience defects. Portal/calendar/auth come from **main**.

---

## Production safety

| Concern | Mitigation |
|---------|------------|
| Data | Experience adds **no** Payload migrations and no production DB scripts |
| Payroll | SQLite dev messaging; production requires existing payroll release gates |
| Feature exposure | `FOUNDER_HYBRID_SHELL_ENABLED` (and env used on Vercel preview) |
| Staff documents | Rely on merged #155 + existing V1-STAFF-006/007 layout guards on main |
| Certification | Re-run **only** after integration conflict resolution: `verify-founder-workspace-scroll.ts`, `verify-founder-chrome-routes.ts`, `capture-experience-certification-phase2.ts` against **preview** URL |
| Build | One `npm run build` on integration branch post-merge; skip redundant full cert on unchanged commits |

---

## Rollback procedures

1. **Vercel:** Promote previous **READY** production deployment (document deployment ID at promote time).  
2. **Founder hybrid:** Disable `FOUNDER_HYBRID_SHELL_ENABLED` in production env → revert to pre-hybrid shell without redeploying alternate branch (verify env cache / redeploy if required).  
3. **Partial UI regression:** Revert integration merge commit on main (single revert SHA) rather than cherry-picking experience commits.  
4. **Sales Intelligence:** Revert #152 merge commit only if sales routes regress; experience CSS can remain if split is needed (avoid unless necessary).  
5. **Staff auth:** Do not roll back #155 without security review; fix forward.  
6. **Payroll:** Roll back payroll release independently; experience guards should continue to show unavailable state if ledger absent.

No database rollback required for experience-only revert.

---

## Pre-promote checklist (integration branch)

- [ ] `origin/main` merged; `tsc` + `build` pass  
- [ ] PR #155 merged to main (or integration branch contains #155)  
- [ ] PR #152 conflicts resolved; sales smokes + founder chrome smokes pass on **preview**  
- [ ] `verify-founder-workspace-scroll.ts` 26/26 on preview  
- [ ] Matt production visual pass (waived locally)  
- [ ] Payroll: confirm Postgres ledger env + release checklist if payroll promote same window  
- [ ] Record production deployment ID and previous deployment ID for rollback  

---

## Files changed on experience (52 paths, +3080 / −125 vs main)

Presentation and founder hybrid only, plus read-only payroll summary guards and QA scripts. Full list: `git diff --name-only origin/main...HEAD` on experience worktree.

---

## Out of scope (unchanged)

- Independent production deploy of experience branch only  
- Primal commercial reconciliation ($1,200 vs $24k)  
- Payroll engine / worktree changes from experience agents  
- Replacing Edition 1 intelligence pipeline  