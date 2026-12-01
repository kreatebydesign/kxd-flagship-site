#!/usr/bin/env bash
# Stage only payroll + founder payroll navigation + Today pulse (no unrelated work).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

git add \
  app/admin/operations/\(studio\)/today/page.tsx \
  app/admin/operations/staff/oversight/page.tsx \
  app/api/admin/staff/payroll/ \
  components/admin/founder-hybrid/FounderHybridTodayScreen.tsx \
  components/admin/operations/shared/operations-nav.ts \
  components/admin/operations/staff/StaffOversightScreen.tsx \
  components/admin/operations/staff/StaffTimeClockScreen.tsx \
  components/admin/operations/staff/StaffWagePaymentCard.tsx \
  components/admin/operations/staff/StaffPayrollExecutiveSummary.tsx \
  components/admin/operations/staff/StaffPayrollFounderWorkspace.tsx \
  components/admin/operations/staff/StaffSimpleRecordPaymentCard.tsx \
  lib/admin/founder-hybrid/nav.ts \
  lib/editions/navigation.ts \
  lib/staff-pay/ \
  lib/staff-time/audit.ts \
  lib/staff-time/load.ts \
  docs/releases/PAYROLL-2026-12-01-ISOLATED-RELEASE.md \
  scripts/prepare-isolated-payroll-release.sh \
  migrations/20261201_staff_wage_partial_allocations.ts \
  migrations/index.ts \
  package.json \
  scripts/dry-run-tyler-november-wage-reconciliation.ts \
  scripts/verify-canonical-payroll-tyler.ts \
  scripts/verify-staff-pay-period-calendar.ts \
  scripts/verify-tyler-november-reconciliation-plan.ts \
  scripts/verify-staff-wage-payments.ts

echo "Staged payroll release files only. Review with: git status && git diff --cached --stat"