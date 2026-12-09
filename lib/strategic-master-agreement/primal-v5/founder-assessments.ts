import { formatPrimalFounderConfidentialNotes } from "../primal-founder-account";
import type { StrategicMasterAgreementPackage } from "../types";
import { formatStripeReconciliationFounderNotes } from "./stripe-reconciliation";
import { PRIMAL_HISTORICAL_COMMITMENTS } from "./historical-commitments";
import { PRIMAL_TECHNOLOGY_MODULES } from "./technology-inventory";

/** Drafting framework per founder direction — pending final approval. */
export const PRIMAL_V5_COMMERCIAL_DRAFTING_FRAMEWORK = {
  developmentOptionId: "recommended-a",
  honorInitial120Hours: true,
  preserveDriverPortalPromises: true,
  automaticSecond120Hours: false,
  maintainAccommodation6250: true,
  preservePaidForServicesAndRights: true,
  preserveKxdIpAndCommercialization: true,
  floridaImplementationSeparate: true,
} as const;

/**
 * Recommended second-period dedicated development capacity (months 7–12).
 * Not binding until founder approves; does not replace legal bracket in agreement text.
 */
export const PRIMAL_V5_RECOMMENDED_SECOND_PERIOD_HOURS = 80;

export const PRIMAL_V5_DEVELOPMENT_ALLOCATION_OPTIONS = [
  {
    id: "recommended-a",
    label: "Option A (recommended framework — pending final approval)",
    firstPeriodHours: 120,
    secondPeriodHours: PRIMAL_V5_RECOMMENDED_SECOND_PERIOD_HOURS,
    secondPeriodNote:
      "Months 1–6: up to 120 dedicated development hours (honor commitment). Driver Portal baseline preserved as existing contractual commitment, not withdrawn. Months 7–12: up to 80 dedicated development hours for net-new scope (recommended for sustainability), not an automatic second 120. Portal continuity + routine maintenance under Schedule A; defect correction per Schedule B.",
    financialImplication:
      "Annual dedicated cap ~200h headline vs 240 if doubled; protects margin while preserving portal and paid-for scope.",
  },
  {
    id: "alternative-b",
    label: "Alternative B",
    firstPeriodHours: 120,
    secondPeriodHours: 80,
    secondPeriodNote:
      "Same as A but explicitly cap all portal enhancement as maintenance under Schedule A after baseline delivery.",
    financialImplication: "Clearer maintenance vs development split; requires JB alignment on portal change requests.",
  },
  {
    id: "alternative-c",
    label: "Alternative C",
    firstPeriodHours: 120,
    secondPeriodHours: null,
    secondPeriodNote: "Leave second period bracketed until hour ledger complete.",
    financialImplication: "Delays execution until ledger reconciled.",
  },
] as const;

export function formatPrimalV5ProfitabilityAssessment(
  pkg?: Pick<
    StrategicMasterAgreementPackage,
    "founderCommercialTermsApproved" | "commercial"
  > | null,
): string {
  const approved = Boolean(pkg?.founderCommercialTermsApproved);
  const lines = [
    "FOUNDER-ONLY PROFITABILITY & CAPACITY ASSESSMENT (estimates — not audited)",
    "",
    "Revenue (contracted annual strategic): $24,000",
    "Stripe-paid first installment (PRIMAL-0024): $12,000 — Stripe paid; bank deposit separate",
    "Accommodation (voided Dec 8, 2026; absorbed into partnership — not separate revenue): $6,250",
    "Prior paid scope (preserve, not in $24k): hosting $1,195 (JMENWKFQ-0020), calendar/reg $5,500 (0017), ads geo expansions (0013/0018)",
    "",
  ];

  if (approved) {
    lines.push(
      "Founder approved Dec 8, 2026: 120 initial dedicated engineering hours; up to 80 additional hours under separate written allocation; two strategic meetings per month; monthly performance reporting.",
      "Execution workflow and entity or authority prerequisites may still be open — approval does not mark those complete.",
    );
  } else {
    lines.push(
      "Drafting framework: Option A; no automatic second 120h; recommended second period 80h dedicated (founder decision pending).",
      "Labor value and historical utilization: require time ledger — not invented.",
    );
  }

  lines.push("", "Sustainability: Stripe verification complete; accommodation voids recorded Dec 8, 2026.");
  return lines.join("\n");
}

export function formatPrimalV5FounderExecutiveNotes(): string {
  const historical = PRIMAL_HISTORICAL_COMMITMENTS.map(
    (r) => `• [${r.evidenceKind}] ${r.topic}: ${r.founderAction}`,
  ).join("\n");
  const tech = `Technology modules inventoried: ${PRIMAL_TECHNOLOGY_MODULES.length} (see in-app Technology tab).`;
  const dev = PRIMAL_V5_DEVELOPMENT_ALLOCATION_OPTIONS.map(
    (o) => `• ${o.label}: ${o.secondPeriodNote}`,
  ).join("\n");

  return [
    formatPrimalFounderConfidentialNotes(),
    "",
    "——— V5.8 PUBLICATION — Founder commercial approvals 2026-12-08 ———",
    "Commercial cadence approved; execution workflow remains founder-controlled.",
    "",
    formatStripeReconciliationFounderNotes(),
    "",
    formatPrimalV5ProfitabilityAssessment(),
    "",
    "DEVELOPMENT ALLOCATION (founder final decision before execution):",
    dev,
    "",
    "HISTORICAL COMMITMENTS:",
    historical,
    "",
    tech,
    "",
    "Founder decision sheet: docs/founder-review/PRIMAL-V5-FOUNDER-DECISION-SHEET.md",
  ].join("\n");
}