# KXD OS Experience — QA data notes (read-only)

This workstream does **not** mutate production data, shared local SQLite business records, or financial ledgers.

## QA-record contamination

Local SQLite and preview fixtures may include **stale or test-only** client fields (retainer amounts, scores, flags). Founder portfolio and Finance overview surfaces reflect **whatever is in the database**, not contractual truth.

Treat certification screenshots and local MRR KPIs as **layout and hierarchy checks** unless verified against the system of record.

## Primal commercial reconciliation (out of scope here)

Primal's legacy **$1,200/month** retainer in QA data must be reconciled separately against the **$24,000** strategic agreement. That reconciliation belongs to commercial operations and the agreement workstream, not the Design System / experience branch.

**Do not** change retainer fields, agreements, or payroll records from `design/kxd-os-experience-optimization-20261210`.

## Payroll

Full payroll panels require Postgres and the payroll release integration. Local SQLite shows an explicit Team notice only.