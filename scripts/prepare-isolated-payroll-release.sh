#!/usr/bin/env bash
# Stage only payroll + advances isolated release.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

git add \
  app/api/admin/staff/payroll/ \
  app/admin/operations/staff/oversight/page.tsx \
  components/admin/operations/staff/StaffPayPeriodPayrollSection.tsx \
  components/admin/operations/staff/StaffEmployeeAdvanceCard.tsx \
  components/admin/operations/staff/StaffPayrollAdvancesAdminCard.tsx \
  components/admin/operations/staff/StaffPayrollExecutiveSummary.tsx \
  components/admin/operations/staff/StaffPayrollFounderWorkspace.tsx \
  components/admin/operations/staff/StaffSimpleRecordPaymentCard.tsx \
  components/admin/operations/staff/StaffWagePaymentCard.tsx \
  components/admin/operations/staff/StaffMyTimePayScreen.tsx \
  lib/staff-pay/ \
  migrations/20261201_staff_wage_partial_allocations.ts \
  migrations/20261202_staff_employee_advances.ts \
  migrations/20261203_staff_cash_disbursements.ts \
  migrations/index.ts \
  package.json \
  scripts/prepare-isolated-payroll-release.sh \
  scripts/apply-tyler-historical-cash-dec-2026.ts \
  scripts/apply-tyler-rent-advance-2026-11-30.ts \
  scripts/verify-tyler-founder-settlement-dec-2026.ts \
  scripts/verify-tyler-pay-period-presentation.ts \
  scripts/verify-staff-employee-advances.ts \
  scripts/verify-wage-allocation-canonical-ms.ts \
  scripts/verify-canonical-payroll-tyler.ts \
  scripts/verify-tyler-november-reconciliation-plan.ts \
  scripts/verify-staff-wage-payments.ts \
  docs/releases/PAYROLL-2026-12-01-ISOLATED-RELEASE-DEPLOY.md \
  docs/releases/PAYROLL-2026-12-02-CORRECTION-SLICE.md

echo "Staged payroll release files only. Review with: git status && git diff --cached --stat"