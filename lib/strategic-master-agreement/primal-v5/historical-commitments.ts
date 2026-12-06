/**
 * Evidence-backed historical commitment inventory (founder-only).
 */

import { PRIMAL_STRIPE_VERIFICATION_SOURCE } from "./stripe-verification-snapshot";

export type CommitmentEvidenceKind =
  | "verified-repo"
  | "package-record"
  | "verified-stripe-readonly"
  | "assumption"
  | "missing";

export type HistoricalCommitmentRow = {
  id: string;
  topic: string;
  commitmentSummary: string;
  source: string;
  sourceDate: string | null;
  evidenceKind: CommitmentEvidenceKind;
  conflictsWithV4: boolean;
  founderAction: string;
};

export const PRIMAL_HISTORICAL_COMMITMENTS: HistoricalCommitmentRow[] = [
  {
    id: "v4-commercial-framework",
    topic: "V5 strategic annual commercial framework (draft)",
    commitmentSummary:
      "$24,000 annual; Nov 25 2026–Nov 24 2027; two $12,000 installments; Google Ads management for existing authorized campaigns; $60/day ad spend client-funded; $6,250 conditional accommodation.",
    source: "docs/legal-sources/primal-strategic-agreement-v5.md",
    sourceDate: "2026",
    evidenceKind: "verified-repo",
    conflictsWithV4: false,
    founderAction: "Preserve for final legal review unless founder directs amendment.",
  },
  {
    id: "stripe-first-paid",
    topic: "First installment — Stripe status",
    commitmentSummary:
      "PRIMAL-0024: $12,000 paid in Stripe, $0 remaining (in_1UfiTjH7v7C2pv8kPp1njRAa). Payment record inpay_1UhcN1H7v7C2pv8k8EAfmTz8 (payment_record). Not independently bank-reconciled.",
    source: PRIMAL_STRIPE_VERIFICATION_SOURCE,
    sourceDate: "2026-12-05",
    evidenceKind: "verified-stripe-readonly",
    conflictsWithV4: false,
    founderAction: "Use Stripe-paid wording in agreement; accounting confirms bank deposit separately.",
  },
  {
    id: "accommodation-6250",
    topic: "Conditional $6,250 accommodation",
    commitmentSummary:
      "JMENWKFQ-0021 $1,750 open (in_1UbH4eH7v7C2pv8k1etGdFvA) + PRIMAL-0022 $4,500 open (in_1UbQF9H7v7C2pv8krL3s6eKz). No credit notes. Waiver upon mutual execution only.",
    source: PRIMAL_STRIPE_VERIFICATION_SOURCE,
    sourceDate: "2026-12-05",
    evidenceKind: "verified-stripe-readonly",
    conflictsWithV4: false,
    founderAction: "Maintain conditional accommodation; authorize accounting treatment on execution.",
  },
  {
    id: "hosting-0020",
    topic: "Annual managed hosting (paid)",
    commitmentSummary:
      "JMENWKFQ-0020: $1,195 paid for annual managed hosting and platform support, Nov 3 2026 – Nov 3 2027.",
    source: PRIMAL_STRIPE_VERIFICATION_SOURCE,
    sourceDate: "2026-12-05",
    evidenceKind: "verified-stripe-readonly",
    conflictsWithV4: false,
    founderAction:
      "Preserve purchased coverage period; clarify relationship to Schedule A website/hosting (no double charging for same period).",
  },
  {
    id: "calendar-0017",
    topic: "Calendar and registration integration (paid)",
    commitmentSummary:
      "JMENWKFQ-0017: $5,500 paid for calendar development, registration integration, event management, website calendar, MotorsportReg alignment, external event sources, Radical schedule preparation.",
    source: PRIMAL_STRIPE_VERIFICATION_SOURCE,
    sourceDate: "2026-12-05",
    evidenceKind: "verified-stripe-readonly",
    conflictsWithV4: false,
    founderAction:
      "Map deliverables to technology inventory; treat as vested paid scope, not new strategic-allocation hours.",
  },
  {
    id: "ads-florida-0018-0013",
    topic: "Google Ads geographic expansion (paid)",
    commitmentSummary:
      "JMENWKFQ-0018 and JMENWKFQ-0013: paid work included Florida geographic targeting expansion.",
    source: PRIMAL_STRIPE_VERIFICATION_SOURCE,
    sourceDate: "2026-12-05",
    evidenceKind: "verified-stripe-readonly",
    conflictsWithV4: false,
    founderAction:
      "Preserve advertising commitments; Florida software implementation and substantial digital launch remain separate commercial addenda (Schedule G).",
  },
  {
    id: "monthly-retainers-legacy",
    topic: "Historical monthly retainers",
    commitmentSummary:
      "Prior monthly retainers covered website management, social oversight, content updates and digital support (pre-strategic-agreement cadence).",
    source: "Founder commercial direction + Stripe/history context",
    sourceDate: "2026-12-05",
    evidenceKind: "assumption",
    conflictsWithV4: false,
    founderAction:
      "Reconcile against Schedule A strategic services; strategic agreement supersedes routine retainer billing for addressed scope only when executed.",
  },
  {
    id: "dev-120-hours",
    topic: "Initial 120-hour development allocation",
    commitmentSummary: "Honor up to 120 dedicated development hours in first six months (Schedule B).",
    source: "primal-v5 Schedule B",
    sourceDate: null,
    evidenceKind: "verified-repo",
    conflictsWithV4: false,
    founderAction: "Reconcile utilization ledger; do not invent historical hours.",
  },
  {
    id: "driver-portal-scope",
    topic: "Driver Portal commitments",
    commitmentSummary:
      "Preserve previously promised Driver Portal functionality per Schedule B and technology inventory.",
    source: "Schedule B; founder commercial direction",
    sourceDate: "2026-12-05",
    evidenceKind: "verified-repo",
    conflictsWithV4: false,
    founderAction: "Classify baseline portal work as existing commitment; carve out from net-new hour cap where verified.",
  },
  {
    id: "second-period-hours",
    topic: "Months 7–12 development capacity",
    commitmentSummary:
      "Do not automatically grant another 120 hours. Option A framework: present founder decision on second-period dedicated capacity.",
    source: "Founder commercial direction (drafting)",
    sourceDate: "2026-12-05",
    evidenceKind: "package-record",
    conflictsWithV4: false,
    founderAction: "Approve recommended second-period hours or alternative before execution bracket removed.",
  },
  {
    id: "prior-signed-agreements",
    topic: "Earlier signed master agreements",
    commitmentSummary:
      "No executed Primal master agreement PDF located in repo. Paid invoices imply prior commercial relationship and deliverable scope.",
    source: "Repository search; Stripe paid history",
    sourceDate: "2026-12-05",
    evidenceKind: "missing",
    conflictsWithV4: false,
    founderAction:
      "Founder to confirm whether any signed agreement remains in force for items not superseded by v5; attach or cite in pre-execution schedule if required.",
  },
  {
    id: "historical-hour-ledger",
    topic: "Engineering hours ledger",
    commitmentSummary: "Not in repo or local exports.",
    source: "Internal systems",
    sourceDate: null,
    evidenceKind: "missing",
    conflictsWithV4: false,
    founderAction: "Export time records before final Schedule B reconciliation.",
  },
  {
    id: "p1-florida",
    topic: "P1 Florida expansion",
    commitmentSummary: "Planned opportunity; ads targeting ≠ software launch or implementation entitlement.",
    source: "Schedule G; Stripe 0013/0018 distinction",
    sourceDate: "2026-12-05",
    evidenceKind: "verified-repo",
    conflictsWithV4: false,
    founderAction: "Separate Florida implementation and licensing addenda; preserve KXD commercialization rights.",
  },
];