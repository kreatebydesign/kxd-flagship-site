#!/usr/bin/env npx tsx
/**
 * Founder-authorized Tyler Nov 2026 wage ledger completion (production Postgres only).
 *
 * Run:
 *   KXD_SERVER_ONLY_SHIM=1 KXD_CONFIRM_PRODUCTION_TYLER_WAGE=1 DATABASE_URL=... \
 *     npx tsx --import ./scripts/shims/register-server-only.mjs \
 *     scripts/apply-production-tyler-november-wage-reconciliation.ts
 */
const EXPECTED_SETTLED_THROUGH_NOV22 = 160_245;
const EXPECTED_UNRESOLVED_EXCESS_NOV30 = 2_922;
const TYLER_ID = 3;
const INTERNAL_REF_NOV21 = "KXD-FOUNDER-HIST-TYLER-WAGE-2026-11-21";
const INTERNAL_REF_NOV30 = "KXD-FOUNDER-HIST-TYLER-WAGE-2026-11-30";
const HISTORICAL_REF_SUFFIX =
  "Founder-confirmed historical Zelle (Nov 2026). No bank confirmation ID on file; internal ledger ID used for duplicate prevention.";

function resolveReference(envName: string, internalId: string): string {
  const fromEnv = process.env[envName]?.trim() ?? "";
  return fromEnv || internalId;
}

function assertProductionTarget(): void {
  const url = process.env.DATABASE_URL?.trim() ?? process.env.DATABASE_URI?.trim() ?? "";
  if (!url || !url.includes("neon.tech")) {
    throw new Error("DATABASE_URL must point at Neon production for this script.");
  }
  process.env.DATABASE_URL = url;
  process.env.DATABASE_URI = url;
  if (process.env.KXD_CONFIRM_PRODUCTION_TYLER_WAGE?.trim() !== "1") {
    throw new Error("Set KXD_CONFIRM_PRODUCTION_TYLER_WAGE=1 after verifying targets.");
  }
}

async function main(): Promise<void> {
  assertProductionTarget();
  const refNov21 = resolveReference("TYLER_ZELLE_REF_NOV21", INTERNAL_REF_NOV21);
  const refNov30 = resolveReference("TYLER_ZELLE_REF_NOV30", INTERNAL_REF_NOV30);

  const { getPayload } = await import("payload");
  const config = (await import("@payload-config")).default;
  const { staffActorFromUser } = await import("../lib/staff");
  const { loadStaffWageSettlementSummary } = await import(
    "../lib/staff-pay/wage-payments/load-settlement.ts"
  );
  const { tylerReconciliationRecordInputs } = await import(
    "../lib/staff-pay/wage-payments/tyler-november-2026-reconciliation-plan.ts"
  );
  const { recordStaffWagePayment, voidStaffWagePayment } = await import(
    "../lib/staff-pay/wage-payments/record.ts"
  );
  const { findActiveStaffWagePaymentByReference } = await import(
    "../lib/staff-pay/wage-payments/queries.ts"
  );
  const { getConnectPostgresExecutor } = await import("../lib/connect/db");
  const { sql } = await import("@payloadcms/db-postgres");

  const payload = await getPayload({ config });
  const operatorUser = await payload.findByID({
    collection: "users",
    id: 1,
    depth: 0,
  });
  const operator = staffActorFromUser(operatorUser);
  if (!operator) throw new Error("Founder operator user not resolved");

  const db = getConnectPostgresExecutor(payload);
  if (!db) throw new Error("Postgres executor unavailable");

  await db.execute(sql`
    UPDATE staff_wage_payments
    SET owner_note = ${"Official biweekly payday Oct 30, 2026. Zelle cash settled Nov 3, 2026 (WFCT22V79F3P). Allocation lines mirror minute snapshots at record time; November payments close ms reconciliation adjustments without changing punches."}
    WHERE id = 1 AND staff_user_id = ${TYLER_ID}
  `);

  const before = await loadStaffWageSettlementSummary(TYLER_ID);
  console.log("[Tyler wage] Before:", {
    documentedCents: before.documentedGrossCents,
    settledCents: before.settledGrossCents,
    outstandingCents: before.outstandingGrossCents,
    paymentCount: before.wagePayments.length,
  });

  for (const ref of [refNov21, refNov30]) {
    const existing = await findActiveStaffWagePaymentByReference(TYLER_ID, ref);
    if (existing) {
      await voidStaffWagePayment(
        operator,
        existing.id,
        "Voided incorrect allocation cents (minute vs ms); re-recording with canonical gross lines.",
      );
      console.log("[Tyler wage] Voided payment", existing.id, ref);
    }
  }

  const inputs = tylerReconciliationRecordInputs(
    { nov21: refNov21, nov30: refNov30 },
    false,
  );
  inputs[0].ownerNote = `${inputs[0].ownerNote ?? ""} ${HISTORICAL_REF_SUFFIX}`.trim();
  inputs[1].ownerNote = `${inputs[1].ownerNote ?? ""} ${HISTORICAL_REF_SUFFIX}`.trim();
  inputs[0].acknowledgeUnresolvedCash = true;
  inputs[1].acknowledgeUnresolvedCash = true;

  for (const input of inputs) {
    let result;
    try {
      result = await recordStaffWagePayment(operator, input);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new Error(`Recording ${input.officialPayrollDate} (${input.externalReference}): ${msg}`);
    }
    console.log("[Tyler wage] Recorded payment", {
      id: result.payment.id,
      idempotent: result.idempotent,
      totalCents: result.payment.totalCents,
      allocatedCents: result.payment.allocatedCents,
      unresolvedExcessCents: result.payment.unresolvedExcessCents,
      reference: result.payment.externalReference,
      allocations: result.allocations,
    });
    if (input.declaredTotalCents === 15_700) {
      if (result.payment.unresolvedExcessCents !== EXPECTED_UNRESOLVED_EXCESS_NOV30) {
        throw new Error(
          `Nov 30 unresolved excess ${result.payment.unresolvedExcessCents}¢, expected ${EXPECTED_UNRESOLVED_EXCESS_NOV30}¢`,
        );
      }
    }
  }

  const after = await loadStaffWageSettlementSummary(TYLER_ID);
  const shift18Unsettled = after.outstandingGrossCents;
  const totalCash = after.wagePayments
    .filter((p) => p.status === "recorded")
    .reduce((s, p) => s + p.totalCents, 0);

  const sumUnresolved = after.wagePayments
    .filter((p) => p.status === "recorded")
    .reduce((s, p) => s + p.unresolvedExcessCents, 0);

  const settledWages = after.settledGrossCents;

  console.log("[Tyler wage] After:", {
    documentedCents: after.documentedGrossCents,
    settledWagesCents: settledWages,
    outstandingThroughShift18: shift18Unsettled,
    totalCashCents: totalCash,
    unresolvedExcessCents: sumUnresolved,
    paymentCount: after.wagePayments.length,
  });

  if (settledWages !== EXPECTED_SETTLED_THROUGH_NOV22) {
    throw new Error(
      `Settled wages ${settledWages}¢ !== expected through Nov 22 ${EXPECTED_SETTLED_THROUGH_NOV22}¢`,
    );
  }
  if (shift18Unsettled !== 4_042) {
    throw new Error(
      `Outstanding ${shift18Unsettled}¢; expected $40.42 accruing for Dec 11 (shift 18 only).`,
    );
  }
  if (totalCash !== 163_167) {
    throw new Error(`Total cash ${totalCash}¢ !== 163167¢`);
  }
  if (sumUnresolved !== EXPECTED_UNRESOLVED_EXCESS_NOV30) {
    throw new Error(`Unresolved excess sum ${sumUnresolved}¢ !== ${EXPECTED_UNRESOLVED_EXCESS_NOV30}¢`);
  }

  console.log("apply-production-tyler-november-wage-reconciliation: OK");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});