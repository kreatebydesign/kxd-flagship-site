import type {
  StrategicMasterAgreementCommercial,
  StrategicMasterAgreementPackage,
} from "../types";
import { formatPrimalV5ProfitabilityAssessment } from "./founder-assessments";
import { PRIMAL_STRIPE_RECONCILIATION, type StripeReconciliationRow } from "./stripe-reconciliation";

function fmtUsd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export function accommodationsVoidCompleted(
  commercial: StrategicMasterAgreementCommercial,
): boolean {
  const rows = commercial.invoiceAccommodations ?? [];
  return rows.length > 0 && rows.every((row) => row.status === "void-completed");
}

export function formatInvoiceAccommodationStatus(
  status: StrategicMasterAgreementCommercial["invoiceAccommodations"][number]["status"],
): string {
  switch (status) {
    case "void-completed":
      return "Void completed";
    case "open-pending-execution":
      return "Open (historical — pending execution)";
    case "proposed-pending-execution":
      return "Proposed (historical — pending execution)";
    default:
      return String(status);
  }
}

/** Stripe rows merged with current package accommodation records for founder UI. */
export function resolvePrimalStripeReconciliationRows(
  pkg: StrategicMasterAgreementPackage,
): StripeReconciliationRow[] {
  const accommodationByRef = new Map(
    pkg.commercial.invoiceAccommodations.map((row) => [row.reference, row]),
  );

  return PRIMAL_STRIPE_RECONCILIATION.map((row) => {
    const accommodation = accommodationByRef.get(row.reference);
    if (!accommodation) return row;
    if (accommodation.status === "void-completed") {
      return {
        ...row,
        claimedStatus: `${accommodation.description ?? row.claimedStatus} — void completed Dec 8, 2026`,
        verificationState: "founder-confirmed",
        recommendedAction:
          "Accounting reconciliation complete for partnership terms. Stripe snapshot verified 2026-12-05; void authorized Dec 8, 2026.",
      };
    }
    return row;
  });
}

export function formatPrimalFounderCapacityAssessment(
  pkg: StrategicMasterAgreementPackage,
): string {
  return formatPrimalV5ProfitabilityAssessment(pkg);
}

export function formatAccommodationFounderSummary(
  commercial: StrategicMasterAgreementCommercial,
): string {
  const total = fmtUsd(commercial.combinedAccommodationUsd);
  if (accommodationsVoidCompleted(commercial)) {
    return `${total} — both accommodation invoices voided Dec 8, 2026 and absorbed per Schedule F`;
  }
  return `${total} — see invoice accommodation lines below`;
}