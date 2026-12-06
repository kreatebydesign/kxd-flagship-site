/**
 * Founder-only confidential account record for Primal strategic agreement.
 * Never render in client portal or client-facing agreement PDFs.
 */

export type PrimalFounderConfidentialAccount = {
  strategicAccountClassification: "Priority 01";
  annualContractedValueUsd: number;
  verifiedPaidFirstInstallmentUsd: number;
  secondInstallmentUsd: number;
  secondInstallmentDue: string;
  proposedInvoiceAccommodationsUsd: number;
  initialEngineeringAllocationHours: number;
  initialEngineeringReconciliationNote: string;
  p1FloridaNote: string;
  futureLicensingNote: string;
  pinnedExecutiveNoteReference: string;
  internalStrategyBullets: string[];
};

export function buildPrimalFounderConfidentialAccount(): PrimalFounderConfidentialAccount {
  return {
    strategicAccountClassification: "Priority 01",
    annualContractedValueUsd: 24_000,
    verifiedPaidFirstInstallmentUsd: 12_000,
    secondInstallmentUsd: 12_000,
    secondInstallmentDue: "2027-05-25",
    proposedInvoiceAccommodationsUsd: 6_250,
    initialEngineeringAllocationHours: 120,
    initialEngineeringReconciliationNote:
      "Reconcile historical hours and Driver Portal treatment before execution (Schedule B).",
    p1FloridaNote:
      "P1 West Palm Beach area: planned expansion opportunity only — not an approved deployment.",
    futureLicensingNote:
      "Core, Professional, Enterprise and location licensing reserved for separate commercial agreements.",
    pinnedExecutiveNoteReference:
      "Production KXD OS executive note id 3 (client id 1): Primal annual partnership | 2027 commercial milestones — authoritative calendar; do not duplicate here.",
    internalStrategyBullets: [
      "Protect KXD intellectual property and reusable architecture.",
      "Deliver all existing contractual commitments.",
      "Track verified Stripe payments separately from draft invoices.",
      "Do not represent Stripe draft in_1UitzyH7v7C2pv8kx5wFVxTo as issued receivable.",
      "Preserve independent commercialization rights (Schedule C).",
      "Separate product investment from client-specific development.",
      "Prevent unlimited development obligations.",
      "Preserve renewal and licensing opportunities without exposing internal pricing to client.",
    ],
  };
}

export function formatPrimalFounderConfidentialNotes(): string {
  const row = buildPrimalFounderConfidentialAccount();
  const lines = [
    "CONFIDENTIAL — FOUNDER COMMERCIAL RECORD (Primal Motorsports)",
    `Strategic classification: ${row.strategicAccountClassification}`,
    `Annual contracted value: $${row.annualContractedValueUsd.toLocaleString("en-US")}`,
    `Stripe paid PRIMAL-0024 / in_1UfiTjH7v7C2pv8kPp1njRAa (inpay_1UhcN1H7v7C2pv8k8EAfmTz8, payment_record): $${row.verifiedPaidFirstInstallmentUsd.toLocaleString("en-US")} — not described as bank-reconciled`,
    `Second installment (Stripe draft in_1UitzyH7v7C2pv8kx5wFVxTo — do not issue): $${row.secondInstallmentUsd.toLocaleString("en-US")} due ${row.secondInstallmentDue}`,
    `Open accommodations pending execution (JMENWKFQ-0021 + PRIMAL-0022): $${row.proposedInvoiceAccommodationsUsd.toLocaleString("en-US")}`,
    `Engineering allocation: ${row.initialEngineeringAllocationHours} hours — ${row.initialEngineeringReconciliationNote}`,
    row.pinnedExecutiveNoteReference,
    `P1 Florida: ${row.p1FloridaNote}`,
    `Future licensing: ${row.futureLicensingNote}`,
    "",
    "Internal strategy:",
    ...row.internalStrategyBullets.map((b) => `• ${b}`),
  ];
  return lines.join("\n");
}