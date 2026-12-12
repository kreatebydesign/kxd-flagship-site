import type { SalesLeadDoc } from "./access";

export type StaffOpportunityIndicatorLevel =
  | "not-assessed"
  | "low"
  | "medium"
  | "high";

export type StaffOpportunityIndicators = {
  fit: StaffOpportunityIndicatorLevel;
  fitReason: string;
  buyingIntent: StaffOpportunityIndicatorLevel;
  buyingIntentReason: string;
  evidenceConfidence: StaffOpportunityIndicatorLevel;
  evidenceConfidenceReason: string;
  priority: StaffOpportunityIndicatorLevel;
  priorityReason: string;
};

function hasProvenance(lead: SalesLeadDoc): boolean {
  return Boolean(
    lead.sourceInquiry ||
      lead.sourceProjectInquiry ||
      lead.sourceResearchLead ||
      lead.sourceWebsiteAudit ||
      lead.sourcePartnerReferral,
  );
}

function levelFromStatus(status: string): StaffOpportunityIndicatorLevel {
  if (status === "discovery") return "medium";
  if (status === "nurturing") return "high";
  if (status === "new") return "low";
  return "not-assessed";
}

/**
 * Deterministic, nonfinancial indicators for staff UI.
 * Does not infer deal value or close probability.
 */
export function deriveStaffOpportunityIndicators(
  lead: SalesLeadDoc,
): StaffOpportunityIndicators {
  const status = String(lead.status ?? "new");
  const provenance = hasProvenance(lead);
  const industry =
    typeof lead.industry === "string" && lead.industry.trim()
      ? lead.industry.trim()
      : null;

  const fit: StaffOpportunityIndicatorLevel = industry
    ? "medium"
    : provenance
      ? "medium"
      : "not-assessed";

  const buyingIntent = levelFromStatus(status);
  const evidenceConfidence: StaffOpportunityIndicatorLevel = provenance
    ? "medium"
    : "not-assessed";

  let priority: StaffOpportunityIndicatorLevel = "not-assessed";
  if (status === "discovery" || status === "nurturing") {
    priority = "high";
  } else if (status === "new" && provenance) {
    priority = "medium";
  } else if (status === "new") {
    priority = "low";
  }

  return {
    fit,
    fitReason: industry
      ? `Industry on file: ${industry}.`
      : provenance
        ? "Linked to a verified intake or research source."
        : "Not enough structured fit evidence yet.",
    buyingIntent,
    buyingIntentReason:
      buyingIntent === "not-assessed"
        ? "Pipeline stage alone does not confirm purchasing intent."
        : `Derived from active pipeline stage (${status}).`,
    evidenceConfidence,
    evidenceConfidenceReason: provenance
      ? "At least one system-linked source reference exists."
      : "No linked inquiry, research, or audit source on this record.",
    priority,
    priorityReason:
      priority === "high"
        ? "Active conversation or response window."
        : priority === "medium"
          ? "New with intake provenance — worth a timely touch."
          : priority === "low"
            ? "Early prospect — qualify before heavy effort."
            : "Set follow-up and next action to establish priority.",
  };
}

export const STAFF_INDICATOR_LABEL: Record<StaffOpportunityIndicatorLevel, string> = {
  "not-assessed": "Not assessed",
  low: "Low",
  medium: "Medium",
  high: "High",
};