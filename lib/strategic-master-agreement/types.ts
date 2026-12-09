/**
 * Reusable strategic master agreement package — schedules, commercial facts, governance.
 * Client-visible fields only. Founder-confidential records live in executive notes.
 */

export const STRATEGIC_MASTER_AGREEMENT_SOURCE = "strategic-master-agreement" as const;

export const STRATEGIC_SCHEDULE_IDS = ["A", "B", "C", "D", "E", "F", "G"] as const;
export type StrategicScheduleId = (typeof STRATEGIC_SCHEDULE_IDS)[number];

export const DEVELOPMENT_GOVERNANCE_CATEGORIES = [
  "existing-contractual-commitment",
  "routine-maintenance",
  "defect-correction",
  "included-engineering",
  "kxd-proprietary-product-investment",
  "additional-client-specific-development",
  "premium-software-capability",
  "additional-location-implementation",
] as const;
export type DevelopmentGovernanceCategory = (typeof DEVELOPMENT_GOVERNANCE_CATEGORIES)[number];

export const DEVELOPMENT_GOVERNANCE_CATEGORY_LABELS: Record<
  DevelopmentGovernanceCategory,
  string
> = {
  "existing-contractual-commitment": "Existing contractual commitment",
  "routine-maintenance": "Routine maintenance",
  "defect-correction": "Defect correction",
  "included-engineering": "Included engineering",
  "kxd-proprietary-product-investment": "KXD proprietary product investment",
  "additional-client-specific-development": "Additional client-specific development",
  "premium-software-capability": "Premium software capability",
  "additional-location-implementation": "Additional location implementation",
};

export const SOFTWARE_COMMERCIAL_FRAMEWORK_KEYS = [
  "strategic-services",
  "included-development",
  "additional-approved-development",
  "foundational-software-access",
  "advanced-software-modules",
  "recurring-software-licensing",
  "perpetual-internal-use-licensing",
  "dedicated-deployments",
  "source-code-access",
  "intellectual-property-acquisition",
  "location-based-licensing",
] as const;
export type SoftwareCommercialFrameworkKey =
  (typeof SOFTWARE_COMMERCIAL_FRAMEWORK_KEYS)[number];

export type StrategicAgreementScheduleSection = {
  heading?: string;
  paragraphs: string[];
  bullets?: string[];
};

export type StrategicAgreementSchedule = {
  id: StrategicScheduleId;
  title: string;
  sections: StrategicAgreementScheduleSection[];
};

export type StrategicInvoiceAccommodation = {
  reference: string;
  amountUsd: number;
  status:
    | "open-pending-execution"
    | "proposed-pending-execution"
    | "void-completed";
  description?: string;
};

export type StrategicInstallmentPaymentStatus =
  | "paid-verified-stripe"
  | "stripe-draft-not-issued"
  | "proposed";

export type StrategicMasterAgreementCommercial = {
  annualStrategicServicesUsd: number;
  initialTermMonths: number;
  termStartDate: string;
  termEndDate: string;
  proposedEffectiveDate: string;
  installments: Array<{
    label: string;
    amountUsd: number;
    dueDescription: string;
    contingentOnRenewal: boolean;
    paymentStatus: StrategicInstallmentPaymentStatus;
    stripeInvoiceNumber?: string;
    stripeInvoiceId?: string;
    plannedIssuanceDate?: string;
    dueDate?: string;
    salesTaxUsd?: number;
    autoFinalize?: boolean;
    autoCharge?: boolean;
  }>;
  initialDevelopmentAllocationHours: number;
  initialDevelopmentAllocationNote: string;
  secondDevelopmentEntitlementNote: string;
  googleAds: {
    includedDuringInitialTerm: boolean;
    managementFeeDuringInitialTerm: string;
    advertisingSpendBaselinePerDayUsd: number;
    advertisingSpendPayer: string;
    complimentaryRenewalAutomatic: boolean;
    expandedScopeNote: string;
  };
  invoiceAccommodations: StrategicInvoiceAccommodation[];
  combinedAccommodationUsd: number;
};

export type StrategicMasterArticle = {
  number: number;
  title: string;
  body: string;
};

export type StrategicCommercialMilestone = {
  date: string;
  label: string;
  kind: "proposed-calendar" | "contractual-reference";
  contractualObligation: boolean;
};

export type StrategicMasterAgreementPackage = {
  schemaVersion: 1;
  seedKey?: string;
  agreementVersion: string;
  reviewStatusLabel: string;
  clientSlug: string;
  clientDisplayName: string;
  title: string;
  portalReviewEnabled: boolean;
  signingConfigured: boolean;
  /** Two client-entity signatures before KXD countersign (Primal v5 and QA fixtures). */
  multiClientPartyExecution?: boolean;
  sourceDocument?: {
    path: string;
    contentSha256: string;
  };
  priorVersions?: Array<{
    version: string;
    status: string;
    archiveReference: string;
  }>;
  masterArticles?: StrategicMasterArticle[];
  preExecutionReconciliation?: string;
  executionBlock?: string;
  legalReviewBlockers?: string[];
  /** Factual items that must be resolved before client signing link (not counsel review). */
  executionReleaseBlockers?: string[];
  /** Internal founder checklist — never client-facing. */
  founderInternalChecklist?: string[];
  founderCommercialTermsApproved?: boolean;
  executionWorkflowEnabled?: boolean;
  commercialMilestones?: StrategicCommercialMilestone[];
  /** Populated at seed time for operator integrity display (not client-facing). */
  documentHashPreview?: string;
  commercial: StrategicMasterAgreementCommercial;
  softwareFramework: Array<{
    key: SoftwareCommercialFrameworkKey;
    clientSummary: string;
  }>;
  expansion: {
    p1FloridaLabel: string;
    p1FloridaStatus: "planned-expansion-opportunity";
    locationAddendumTopics: string[];
  };
  schedules: StrategicAgreementSchedule[];
  developmentGovernance: {
    categories: DevelopmentGovernanceCategory[];
    trackedItems: Array<{
      id: string;
      title: string;
      category: DevelopmentGovernanceCategory;
      approvedScopeNote: string;
      hoursBudget: number | null;
      status: "planned" | "active" | "complete" | "pending-authorization";
      agreementVersion: string;
    }>;
  };
};

export type StrategicMasterAgreementLegalProvisions = {
  strategicMasterAgreement?: StrategicMasterAgreementPackage | null;
};