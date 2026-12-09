/**
 * Founder-only snapshot from Stripe verification (read-only Dec 5, 2026) and
 * founder-authorized voids (Dec 8, 2026 — no agent mutations).
 */

export const PRIMAL_STRIPE_VERIFICATION_SOURCE =
  "KXD live Stripe: read-only verification 2026-12-05; JMENWKFQ-0021 and PRIMAL-0022 voided 2026-12-08 (founder-authorized)";

export const PRIMAL_STRIPE_VERIFICATION_SNAPSHOT = {
  verifiedAt: "2026-12-05",
  noCreditNotesOnListedInvoices: true,
  noStripeMutations: true,
  invoices: {
    primal0024: {
      number: "PRIMAL-0024",
      stripeInvoiceId: "in_1UfiTjH7v7C2pv8kPp1njRAa",
      amountUsd: 12_000,
      status: "paid",
      amountRemainingUsd: 0,
      paymentRecordId: "inpay_1UhcN1H7v7C2pv8k8EAfmTz8",
      paymentRecordType: "payment_record",
      bankReceiptNote:
        "Payment type is payment_record, not a completed Stripe PaymentIntent. Actual bank receipt remains subject to reconciliation.",
    },
    primal0022: {
      number: "PRIMAL-0022",
      stripeInvoiceId: "in_1UbQF9H7v7C2pv8krL3s6eKz",
      amountUsd: 4_500,
      status: "void",
      amountRemainingUsd: 0,
      voidAuthorizedAt: "2026-12-08",
      accommodationNote:
        "Voided and absorbed into annual strategic partnership per Schedule F (not a separate payment or credit).",
    },
    jmenwkfq0021: {
      number: "JMENWKFQ-0021",
      stripeInvoiceId: "in_1UbH4eH7v7C2pv8k1etGdFvA",
      amountUsd: 1_750,
      status: "void",
      amountRemainingUsd: 0,
      voidAuthorizedAt: "2026-12-08",
      accommodationNote:
        "Voided and absorbed into annual strategic partnership per Schedule F (not a separate payment or credit).",
    },
    secondInstallmentDraft: {
      label: "Second installment (draft, not issued)",
      stripeInvoiceId: "in_1UitzyH7v7C2pv8kx5wFVxTo",
      amountUsd: 12_000,
      status: "draft",
      servicePeriodNote: "Correct service period May 25 through November 24, 2027.",
    },
  },
  priorPaidInvoices: [
    {
      number: "JMENWKFQ-0020",
      amountUsd: 1_195,
      status: "paid",
      description:
        "Annual managed hosting and platform support, November 3, 2026 through November 3, 2027.",
      preserveNote: "Preserve previously purchased coverage; reconcile overlap with Schedule A strategic services.",
    },
    {
      number: "JMENWKFQ-0017",
      amountUsd: 5_500,
      status: "paid",
      description:
        "Calendar development and customer registration integration (event management, website calendar, registration flow, MotorsportReg alignment, external event-source architecture, Radical schedule preparation).",
      preserveNote: "Preserve paid-for scope and existing usage rights; map to technology inventory.",
    },
    {
      number: "JMENWKFQ-0018",
      amountUsd: null as number | null,
      status: "paid",
      description: "Google Ads geographic targeting expansion (includes Florida).",
      preserveNote:
        "Preserve verified advertising commitments; distinguish from separately negotiated Florida software implementation and substantial digital launch.",
    },
    {
      number: "JMENWKFQ-0013",
      amountUsd: null as number | null,
      status: "paid",
      description: "Google Ads geographic targeting expansion (includes Florida).",
      preserveNote: "Same distinction as JMENWKFQ-0018.",
    },
  ],
} as const;