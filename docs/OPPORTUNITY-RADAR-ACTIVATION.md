# Opportunity Radar activation path

Audit baseline: **manual human-reviewed intake** is implemented. Paid research providers are **off** (`providerExecutionStatus: "idle"`, `researchCostCents: 0`).

## What exists today

| Capability | Location | Status |
|------------|----------|--------|
| Review queue UI | `/admin/sales/discover` | Operational on isolated SQLite |
| Manual intake API | Staff radar intake (`createManualRadarReview`) | Verified in operational cert |
| Intent classification | `classifyIntentFromEvidence` | HOT requires verified contact + explicit signal/fit rules |
| Persistence | `sales-radar-reviews` (Postgres migration included) | Requires staging migration on Neon |
| Pipeline stages | `RADAR_PIPELINE_STAGES` | Documented on discover page |

## Lowest-cost practical workflow (recommended)

1. **Staff discovery** (Cathy: relationships; Tyler: outbound research) documents evidence in notes.
2. **Manual intake** into radar with source URLs, buying signals, and contact verification status **unverified/partial/verified**.
3. **Founder review** on Opportunity Radar queue; promote to sales lead via existing lead workflows (no fabricated contacts).
4. **Assignment** through existing staff prospect ownership APIs.
5. **Outreach logging** on prospect records; follow-ups in staff workspace.
6. **Qualified meeting** booking when contact data is verified (simulated → test → live calendar per calendar doc).

Cost: **$0 incremental software** at this tier (internal labor only).

## Explicitly out of scope without approval

- Automated unsolicited email or messaging.
- Fabricated leads or invented contact information.
- Paid provider APIs (budget line item TBD; wire through `providerExecutionStatus` when approved).

## Expected future operating costs (separate authorization)

Document for founder decision only; **not activated**:

| Option | Typical use | Order-of-magnitude |
|--------|-------------|--------------------|
| Manual only | Current path | $0 provider fees |
| Lightweight enrichment API | Verified business identity | TBD per vendor (estimate per-query cents) |
| Managed research agent | Broad scraping + ranking | Higher monthly minimum; requires dedup + compliance review |

Enforce per-org budget fields already modeled on radar reviews before enabling any paid execution.

## Postgres dependency

Apply `migrations/20261203_sales_intelligence_s2_s3_radar.ts` on an isolated Neon staging branch before production radar data is shared across environments.