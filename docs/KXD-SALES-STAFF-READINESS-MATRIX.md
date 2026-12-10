# Staff sales readiness matrix (December 2026)

Engineering reflects **isolated dev** and **staging** certification. Production values require founder verification on authorized workstation. **Draft compensation not activated.**

| Dimension | Tyler Rethwill (BDS) | Cathy Lunger (CDS) | Teresa Loveday (BDC) |
|-----------|----------------------|--------------------|----------------------|
| Staff account | Dev: `sales-dev+bds@kxd-sales-intelligence-verify.local` · Prod: verify `users` row | Dev: `sales-dev+cds@...` · Prod: verify | Prod: BDC role required |
| Role & capabilities | `business_development_specialist` + `staff.sales.manage` | `client_development_specialist` + manage | `business_development_coordinator` + manage |
| Employment documentation | **Founder:** production inspect (below) | Assign via `/admin/operations/staff/oversight/documents` | Same |
| NDA / signature | Gate: `confidentiality-nda` + `employment-agreement` complete | Same gate | Same gate |
| Onboarding gate | `sales-operational-gate.ts` blocks sales APIs until docs complete | Same | Same |
| Lead eligibility | Inbound rotation + assigned prospects | Same + mobile-certified UI | Communication-first UX |
| Branded email | Not provisioned (see communication architecture doc) | Not provisioned | Not provisioned |
| Mobile workflow | Desktop certified; device QA outstanding | Static mobile pass; hardware QA outstanding | BDC desktop path |
| Meeting scheduling | Simulated booking default; live Google gated | Same | Same |
| Performance dashboard | Sales Club + performance rollup | Same | Same |
| Compensation | Preserve executed agreements only | Draft visible on earnings (CDS template) — **not accrual** | December draft in bundle — **not surfaced on earnings UI** |

## Kyle

Excluded from inbound rotation and scoreboard unless explicitly granted BDS/CDS/BDC + `staff.sales.manage`.

## Tyler production document inspection (read-only)

Authorized shell only. Do not paste credentials into chat.

```bash
cd .worktrees/integration-sales-intelligence-20261209
KXD_CONFIRM_PRODUCTION_READ=1 DATABASE_URI='<production-direct-uri>' \
  npx tsx scripts/inspect-sales-team-onboarding-readonly.ts
```

`KXD_PRODUCT_CERT_SKIP_SALES_GATE=1` only bypasses the gate in isolated dev or QA SQLite paths; it is ignored on Vercel production.

Review stdout for executed employment/comp terms before changing assignment load or presenting December draft incentives.