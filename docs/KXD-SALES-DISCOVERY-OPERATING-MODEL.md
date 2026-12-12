# Sales discovery operating model (December 2026)

Worktree: `.worktrees/feat-sales-intelligence-s1` · Port **3001** isolated dev.

## Principle

Prospect intelligence must be **evidence-backed and automated where possible**. Manual one-off entry is a fallback, not the primary operating model. No fabricated contacts. No production outreach from certification or scan jobs.

## Minimum viable automated workflow (no paid providers)

| Step | Mechanism | Cost |
|------|-----------|------|
| Discovery | Scan unpromoted `inquiries`, `project-inquiries`, `website-audits`, `research-leads`, `sales-radar-reviews` | $0 (existing DB) |
| Source verification | Email/website present on source row; audit score when available | $0 |
| Qualification | `lib/sales-intelligence/discovery/qualify.ts` (tier + service fit across evergreen categories) | $0 |
| Deduplication | `lib/sales/commercial-identity-guard.ts` | $0 |
| Suppression | `lib/sales/prospect-eligibility-guard.ts` + founder suppressions | $0 |
| Founder review | `/admin/sales/discover` + `GET /api/admin/sales/discovery/scan` | $0 |
| Assignment | Inbound rotation on promote (`lib/sales/inbound-staff-assignment.ts`) | $0 |
| Staff dashboard | `/admin/operations/staff/sales/*` | $0 |

### Founder scan API (read-only)

```http
GET /api/admin/sales/discovery/scan?limitPerSource=40
```

Returns ranked candidates with evidence, qualification reasoning, recommended services, and suppression blocks. **Does not promote or contact anyone.**

### Promotion paths (founder/operator action)

1. **Research desk** → `POST /api/admin/research-leads/promote`
2. **Inbound** → existing promote-inbound flows (contact, Start Project, website audit)
3. **Radar** → staff intake API → founder discover queue (sales-lead link pending dedicated promote UI)

### Daily cadence (target)

1. Morning: founder scan API or scheduled job (future; requires explicit automation approval).
2. Promote top **eligible** high/medium candidates until staff queues reach operational load (~10 open qualified prospects per active seller).
3. Staff work assigned lists only; no self-serve price or contract authority.

## Not activated

- Paid research providers, Firecrawl agents, or external list purchases
- Autonomous email outreach
- Production cron without founder approval

## Initial batch of 30

Source from **production** scan results after RC deploy to staging/production (founder executes). Assign 10 each to Tyler (BDS), Cathy (CDS), Teresa (BDC) via `assignedStaffUser` with assignment history. Never seed fictional production prospects.