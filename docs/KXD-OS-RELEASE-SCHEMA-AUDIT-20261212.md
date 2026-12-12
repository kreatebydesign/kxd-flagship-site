# Integrated release schema audit (12 Dec 2026)

## Scope

Payload collections and custom tables introduced or extended by PR #156 integration:

- Sales Intelligence S2/S3 (`20261203_*`)
- Sales Stage B/C (`20261205_*`)
- Prospect suppressions (`20261209_*`)
- Sales Leads qualification fields (`20261212_*`) — closes preview `/admin/sales` 500

Payroll engine tables (`20261201`–`20261203_staff_*`) are **out of release scope** for this RC promote unless separately authorized.

## Findings (preview-kxd-os)

| Phase | Area | Result |
|-------|------|--------|
| Before `20261212` | `sales_leads` qualification columns + status enum values | **Drift** (preview `/admin/sales` HTTP 500) |
| After `20261212` apply | 8 core `sales_*` tables + `sales_leads` columns + status enum | **Aligned** (`integrated-release-schema-audit.json` pass) |

## Findings (production main, read-only metadata)

| Area | Expected for integrated release | Observed |
|------|-----------------------------------|----------|
| `payload_migrations` | `20261203` / `20261205` / `20261209` / `20261212` | **None applied** |
| `sales_meeting_bookings`, `sales_radar_reviews`, etc. | Present | **Absent** |
| `sales_leads` qualification columns | Present | **Absent** |
| `enum_sales_leads_status` extended values | Present | **Absent** |

No additional Payload collection drift beyond the sales intelligence migration set was detected against preview after `20261212`.

## Remediation migration

`migrations/20261212_sales_leads_intelligence_qualification_fields.ts`

- Additive enums and columns with defaults.
- Extends `enum_sales_leads_status` (idempotent `ADD VALUE IF NOT EXISTS`).
- Backfills NULLs to defaults for new enum columns.
- Repeat-safe (`IF NOT EXISTS`).

## Verification

- `npx tsx scripts/audit-integrated-release-schema.ts` (preview `DATABASE_URI` via cert env).
- Preview HTTP: `/admin/sales` returns 200 after migration apply.

Machine-readable output: `storage/qa/schema-audit/integrated-release-schema-audit.json`.