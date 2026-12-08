/**
 * Founder-only Stripe reconciliation (read-only). Never mutates Stripe.
 */

import {
  PRIMAL_STRIPE_VERIFICATION_SNAPSHOT,
  PRIMAL_STRIPE_VERIFICATION_SOURCE,
} from "./stripe-verification-snapshot";

export type StripeReconciliationRow = {
  reference: string;
  stripeInvoiceId: string | null;
  amountUsd: number;
  claimedStatus: string;
  verificationState:
    | "package-record-only"
    | "verified-stripe-readonly-2026-12-05"
    | "founder-confirmed";
  recommendedAction: string;
};

const snap = PRIMAL_STRIPE_VERIFICATION_SNAPSHOT;

export const PRIMAL_STRIPE_RECONCILIATION: StripeReconciliationRow[] = [
  {
    reference: "PRIMAL-0024",
    stripeInvoiceId: snap.invoices.primal0024.stripeInvoiceId,
    amountUsd: snap.invoices.primal0024.amountUsd,
    claimedStatus: `paid in Stripe, $${snap.invoices.primal0024.amountRemainingUsd} remaining; payment_record ${snap.invoices.primal0024.paymentRecordId} (not bank-reconciled)`,
    verificationState: "verified-stripe-readonly-2026-12-05",
    recommendedAction:
      "Agreement may reference Stripe paid status. Do not describe as independently bank-reconciled. Accounting confirms deposit separately.",
  },
  {
    reference: "JMENWKFQ-0021",
    stripeInvoiceId: snap.invoices.jmenwkfq0021.stripeInvoiceId,
    amountUsd: snap.invoices.jmenwkfq0021.amountUsd,
    claimedStatus: "void (founder-authorized Dec 8, 2026); absorbed into $24,000 partnership",
    verificationState: "founder-confirmed",
    recommendedAction:
      "Internal accounting reconciliation only. Client-facing terms in Schedule F; no further Stripe action.",
  },
  {
    reference: "PRIMAL-0022",
    stripeInvoiceId: snap.invoices.primal0022.stripeInvoiceId,
    amountUsd: snap.invoices.primal0022.amountUsd,
    claimedStatus: "void (founder-authorized Dec 8, 2026); absorbed into $24,000 partnership",
    verificationState: "founder-confirmed",
    recommendedAction: "Internal accounting reconciliation only.",
  },
  {
    reference: "Second installment draft",
    stripeInvoiceId: snap.invoices.secondInstallmentDraft.stripeInvoiceId,
    amountUsd: snap.invoices.secondInstallmentDraft.amountUsd,
    claimedStatus: "draft, not issued (verified)",
    verificationState: "verified-stripe-readonly-2026-12-05",
    recommendedAction:
      "Do not issue until May 2027 plan. Service period May 25 – Nov 24, 2027 confirmed in Stripe draft.",
  },
];

export function formatStripeReconciliationFounderNotes(): string {
  const priorPaid = snap.priorPaidInvoices.map(
    (p) =>
      `• ${p.number}: $${p.amountUsd != null ? p.amountUsd.toLocaleString("en-US") : "—"} paid — ${p.description}`,
  );
  return [
    `STRIPE READ-ONLY RECONCILIATION — ${PRIMAL_STRIPE_VERIFICATION_SOURCE}`,
    `Accommodation invoices JMENWKFQ-0021 and PRIMAL-0022: void Dec 8, 2026 (not fictitious payment).`,
    ...PRIMAL_STRIPE_RECONCILIATION.map(
      (r) => `• ${r.reference} (${r.stripeInvoiceId ?? "n/a"}): $${r.amountUsd.toLocaleString("en-US")} — ${r.claimedStatus}`,
    ),
    "",
    "Prior paid invoices (preserve rights / reconcile to Schedule A or inventory):",
    ...priorPaid,
    "",
    snap.invoices.primal0024.bankReceiptNote,
    "",
    "Agent did not mutate Stripe. Founder-authorized voids recorded Dec 8, 2026.",
  ].join("\n");
}