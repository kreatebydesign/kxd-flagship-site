# KXD OS integrated RC — controlled production release sequence

**Purpose:** Prevent application promotion ahead of database compatibility. No default full-database restore rollback (preserves intervening transactions).

## Preconditions

- Successor integration SHA certified on preview (`dpl_*` @ merge candidate).
- Founder authorization for production.
- Documented production rollback deployment ID (current live KXD production before promote).
- Neon snapshot / PITR recovery point on `kxd-flagship-db` **main** immediately before migrations.

## Production baseline (12 Dec 2026)

| System | SHA | Vercel deployment |
|--------|-----|-------------------|
| **KXD OS (live production)** | `721446dd` | `dpl_2w6UBFyyDqjrZjSAxybPCYPkE3rU` |
| **Primal (released separately)** | `84a6564` | `dpl_4WbAVR9bjyTZFEPypjTsksqtoZ1c` |

Contract **9** on production main already has `portalReviewEnabled: true` (read-only verified). Do not run production portal-enable scripts during this release.

## Sequence (single coordinated release)

1. **Freeze production deploy trigger**
   - Pause Vercel auto-production deploy for `main`, or merge with deployment protection / manual promote only.
   - Record current production deployment ID: `dpl_2w6UBFyyDqjrZjSAxybPCYPkE3rU` (`721446dd`, READY).

2. **Database recovery point**
   - Create Neon snapshot on branch `main` (`br-tiny-morning-afqn555m`).
   - Record snapshot ID and timestamp.

3. **Apply backward-compatible migrations (production main)**
   - In order (Payload registry):
     1. `20261203_sales_intelligence_s2_s3_radar`
     2. `20261205_sales_stage_b_c_closure`
     3. `20261209_sales_prospect_suppressions`
     4. `20261212_sales_leads_intelligence_qualification_fields`
   - Verify `payload_migrations` rows and `sales_leads` columns (`location`, `internal_priority`, `founder_meeting_state`, `proposal_readiness`).
   - Run read-only privacy scripts against production config if available.

4. **Merge integration PR to `main`**
   - Merge #156 (or successor) **after** migrations succeed.
   - Trigger **one** production Vercel deployment from `main**.

5. **Post-release smoke (production)**
   - Staff document template POST (operator).
   - `/admin/sales` 200 (founder).
   - Staff sales routes (BDS).
   - Primal portal strategic agreement PDF/review when `portalReviewEnabled`.
   - Founder Today/Work scroll (manual or scripted).

## Rollback (application-first)

| Step | Action |
|------|--------|
| App | Redeploy prior production Vercel deployment ID from step 1. |
| DB | Migrations are additive; **do not** restore full DB unless catastrophic schema failure. Forward-fix preferred. |
| Primal | Independent Primal deployment (`84a6564`); roll back via its deployment ID if needed. |

## Explicitly not in default rollback

- Full Neon branch restore (drops legitimate business writes since snapshot).
- Payroll engine migrations or ledger mutations.