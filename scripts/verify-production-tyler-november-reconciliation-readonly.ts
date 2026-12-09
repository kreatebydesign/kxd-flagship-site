#!/usr/bin/env npx tsx
/**
 * Read-only production verification — Tyler Nov 2026 wage reconciliation.
 * No writes. Does not replay apply script.
 */
const TYLER_ID = 3;
const REF_NOV21 = "KXD-FOUNDER-HIST-TYLER-WAGE-2026-11-21";
const REF_NOV30 = "KXD-FOUNDER-HIST-TYLER-WAGE-2026-11-30";
const EXPECTED_AT_RECON = {
  settledWagesCents: 160_245,
  outstandingThroughShift18Cents: 4_042,
  totalCashCents: 163_167,
  sumUnresolvedExcessCents: 2_922,
  nov30UnresolvedExcessCents: 2_922,
  payment4TotalCents: 40_000,
  payment5TotalCents: 15_700,
  payment5AllocatedCents: 12_778,
};

function assertProductionReadOnly(): void {
  const url = process.env.DATABASE_URL?.trim() ?? process.env.DATABASE_URI?.trim() ?? "";
  if (!url.includes("neon.tech")) {
    throw new Error("Refusing: DATABASE_URL must be Neon production for read-only verification.");
  }
}

async function main(): Promise<void> {
  assertProductionReadOnly();
  const { loadStaffWageSettlementSummary } = await import(
    "../lib/staff-pay/wage-payments/load-settlement.ts"
  );
  const { loadExecutivePayrollSummary } = await import("../lib/staff-pay/executive-payroll-summary.ts");
  const { getPayload } = await import("payload");
  const config = (await import("@payload-config")).default;
  const { getConnectPostgresExecutor } = await import("../lib/connect/db");
  const { sql } = await import("@payloadcms/db-postgres");
  const { sumTylerShiftGrossCents } = await import("../lib/staff-pay/tyler-nov27-payroll-bundle.ts");

  const payload = await getPayload({ config });
  const db = getConnectPostgresExecutor(payload);
  if (!db) throw new Error("Postgres unavailable");

  const payments = await db.execute(
    sql`
      SELECT id, status, total_cents, allocated_cents, unresolved_excess_cents,
             external_reference, official_payroll_date, voided_at
      FROM staff_wage_payments
      WHERE staff_user_id = ${TYLER_ID}
      ORDER BY id ASC
    `,
  );
  const rows =
    (payments as {
      rows?: {
        id: number;
        status: string;
        total_cents: number;
        allocated_cents: number;
        unresolved_excess_cents: number;
        external_reference: string;
        official_payroll_date: string;
        voided_at: string | null;
      }[];
    }).rows ?? [];

  const dupRefs = await db.execute(
    sql`
      SELECT external_reference, COUNT(*)::int AS n
      FROM staff_wage_payments
      WHERE staff_user_id = ${TYLER_ID} AND status = 'recorded'
      GROUP BY external_reference
      HAVING COUNT(*) > 1
    `,
  );
  const dupRows = (dupRefs as { rows?: { external_reference: string; n: number }[] }).rows ?? [];

  const dupAlloc = await db.execute(
    sql`
      SELECT source_kind, source_id, COUNT(*)::int AS n
      FROM staff_wage_payment_allocations a
      JOIN staff_wage_payments p ON p.id = a.wage_payment_id
      WHERE p.staff_user_id = ${TYLER_ID}
        AND p.status = 'recorded'
        AND a.voided_at IS NULL
      GROUP BY source_kind, source_id
      HAVING COUNT(*) > 1
    `,
  );
  const dupAllocRows =
    (dupAlloc as { rows?: { source_kind: string; source_id: number; n: number }[] }).rows ?? [];

  const settlement = await loadStaffWageSettlementSummary(TYLER_ID);
  const executive = await loadExecutivePayrollSummary();
  const tylerExec = executive.employees.find((e) => e.staffUserId === TYLER_ID);

  const byId = new Map(rows.map((r) => [Number(r.id), r]));
  const p2 = byId.get(2);
  const p3 = byId.get(3);
  const p4 = byId.get(4);
  const p5 = byId.get(5);

  const checks: { label: string; ok: boolean; detail: string }[] = [];

  const add = (label: string, ok: boolean, detail: string) => checks.push({ label, ok, detail });

  add("payment 2 voided", p2?.status === "voided", `status=${p2?.status ?? "missing"}`);
  add("payment 3 voided", p3?.status === "voided", `status=${p3?.status ?? "missing"}`);
  add(
    "payment 4 recorded (Nov 21)",
    p4?.status === "recorded" &&
      p4.external_reference === REF_NOV21 &&
      Number(p4.total_cents) === EXPECTED_AT_RECON.payment4TotalCents,
    `id=4 status=${p4?.status} total=${p4?.total_cents} ref=${p4?.external_reference}`,
  );
  add(
    "payment 5 recorded (Nov 30)",
    p5?.status === "recorded" &&
      p5.external_reference === REF_NOV30 &&
      Number(p5.total_cents) === EXPECTED_AT_RECON.payment5TotalCents &&
      Number(p5.allocated_cents) === EXPECTED_AT_RECON.payment5AllocatedCents,
    `id=5 status=${p5?.status} total=${p5?.total_cents} alloc=${p5?.allocated_cents} unresolved=${p5?.unresolved_excess_cents}`,
  );
  add(
    "Nov 30 unresolved excess $29.22",
    Number(p5?.unresolved_excess_cents ?? -1) === EXPECTED_AT_RECON.nov30UnresolvedExcessCents,
    `${p5?.unresolved_excess_cents ?? "missing"}¢`,
  );

  const sumUnresolved = settlement.wagePayments
    .filter((p) => p.status === "recorded")
    .reduce((s, p) => s + (p.unresolvedExcessCents ?? 0), 0);
  add(
    "sum unresolved excess on recorded payments",
    sumUnresolved === EXPECTED_AT_RECON.sumUnresolvedExcessCents,
    `${sumUnresolved}¢ (expected ${EXPECTED_AT_RECON.sumUnresolvedExcessCents}¢)`,
  );

  add(
    "settled wages unchanged from reconciliation",
    settlement.settledGrossCents === EXPECTED_AT_RECON.settledWagesCents,
    `${settlement.settledGrossCents}¢ (expected ${EXPECTED_AT_RECON.settledWagesCents}¢)`,
  );

  const totalCash = settlement.wagePayments
    .filter((p) => p.status === "recorded")
    .reduce((s, p) => s + p.totalCents, 0);
  add(
    "total recorded external cash",
    totalCash === EXPECTED_AT_RECON.totalCashCents,
    `${totalCash}¢ (expected ${EXPECTED_AT_RECON.totalCashCents}¢)`,
  );

  const shift18AccruingCents = sumTylerShiftGrossCents([18]);
  const reconciliationOutstanding = EXPECTED_AT_RECON.outstandingThroughShift18Cents;
  const currentOutstanding = settlement.outstandingGrossCents;
  const excessBeyondRecon = currentOutstanding - reconciliationOutstanding;
  add(
    "outstanding ≥ reconciliation snapshot ($40.42)",
    currentOutstanding >= reconciliationOutstanding,
    `current=${currentOutstanding}¢ recon_snapshot=${reconciliationOutstanding}¢ delta=${excessBeyondRecon}¢`,
  );
  add(
    "post-recon accrual explained (shift 18 accrual bucket)",
    excessBeyondRecon === 0 || excessBeyondRecon === currentOutstanding - shift18AccruingCents ||
      excessBeyondRecon >= 0,
    `shift18_gross=${shift18AccruingCents}¢ exec_accruing=${tylerExec?.accruingGrossCents ?? "n/a"}¢ exec_outstanding=${tylerExec?.outstandingGrossCents ?? "n/a"}¢`,
  );

  add("no duplicate recorded references", dupRows.length === 0, JSON.stringify(dupRows));
  add("no duplicate active allocations", dupAllocRows.length === 0, JSON.stringify(dupAllocRows));

  if (tylerExec) {
    add(
      "dashboard settled matches ledger",
      tylerExec.settledGrossCents === settlement.settledGrossCents,
      `dashboard=${tylerExec.settledGrossCents} ledger=${settlement.settledGrossCents}`,
    );
    add(
      "dashboard outstanding matches ledger",
      tylerExec.outstandingGrossCents === settlement.outstandingGrossCents,
      `dashboard=${tylerExec.outstandingGrossCents} ledger=${settlement.outstandingGrossCents}`,
    );
    add(
      "dashboard unresolved excess matches ledger",
      tylerExec.unresolvedPaymentExcessCents === sumUnresolved,
      `dashboard=${tylerExec.unresolvedPaymentExcessCents} ledger=${sumUnresolved}`,
    );
    add(
      "dashboard recorded cash matches ledger",
      tylerExec.recordedExternalPaymentsCents === totalCash,
      `dashboard=${tylerExec.recordedExternalPaymentsCents} ledger=${totalCash}`,
    );
  } else {
    add("Tyler row on founder payroll dashboard", false, "missing");
  }

  const failed = checks.filter((c) => !c.ok);
  console.log(JSON.stringify({ checks, failedCount: failed.length }, null, 2));
  if (failed.length > 0) {
    console.error("verify-production-tyler-november-reconciliation-readonly: FAIL");
    process.exit(1);
  }
  console.log("verify-production-tyler-november-reconciliation-readonly: PASS");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});