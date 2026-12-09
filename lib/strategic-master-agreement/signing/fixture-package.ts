import type { StrategicMasterAgreementPackage } from "../types";
import { buildPrimalStrategicAgreementV5Package } from "../primal-v5/primal-v5-draft";
import { composeStrategicMasterAgreementBody } from "../compose-body";

/** Fictional agreement for local signing QA only — not Primal v4 text. */
export function buildStrategicSigningFixturePackage(): StrategicMasterAgreementPackage {
  const bodyArticle =
    "This Quality Assurance Strategic Agreement is between Kreate by Design, LLC (KXD) and Northline Performance Group, LLC (Client) for internal signing workflow certification only. Version QA-1.0.";
  return {
    schemaVersion: 1,
    seedKey: "qa-strategic-signing-fixture-v1",
    agreementVersion: "QA-1.0",
    reviewStatusLabel: "QA fixture — approved for signing test",
    clientSlug: "qa-strategic-signing-client",
    clientDisplayName: "Northline Performance Group, LLC",
    title: "Quality Assurance Strategic Services Agreement",
    portalReviewEnabled: false,
    signingConfigured: true,
    masterArticles: [
      { number: 1, title: "Parties", body: bodyArticle },
      {
        number: 2,
        title: "Term",
        body: "Thirty (30) days from execution for test purposes only.",
      },
    ],
    schedules: [
      {
        id: "A",
        title: "Test scope",
        sections: [{ paragraphs: ["One included deliverable: signing workflow validation."] }],
      },
    ],
    commercial: {
      annualStrategicServicesUsd: 1,
      initialTermMonths: 1,
      termStartDate: "2026-01-01",
      termEndDate: "2026-01-31",
      proposedEffectiveDate: "2026-01-01",
      installments: [
        {
          label: "Test",
          amountUsd: 1,
          dueDescription: "Not billed",
          contingentOnRenewal: false,
          paymentStatus: "proposed",
        },
      ],
      initialDevelopmentAllocationHours: 1,
      initialDevelopmentAllocationNote: "QA only",
      secondDevelopmentEntitlementNote: "N/A",
      googleAds: {
        includedDuringInitialTerm: false,
        managementFeeDuringInitialTerm: "N/A",
        advertisingSpendBaselinePerDayUsd: 0,
        advertisingSpendPayer: "N/A",
        complimentaryRenewalAutomatic: false,
        expandedScopeNote: "N/A",
      },
      invoiceAccommodations: [],
      combinedAccommodationUsd: 0,
    },
    softwareFramework: [
      { key: "strategic-services", clientSummary: "QA fixture scope only." },
    ],
    expansion: {
      p1FloridaLabel: "N/A",
      p1FloridaStatus: "planned-expansion-opportunity",
      locationAddendumTopics: [],
    },
    developmentGovernance: {
      categories: ["included-engineering"],
      trackedItems: [],
    },
    legalReviewBlockers: [],
  };
}

/** Primal v5 multi-entity signing QA (fictional client; not contract id 1). */
export function buildPrimalMultiSigningQaPackage(): StrategicMasterAgreementPackage {
  const primal = buildPrimalStrategicAgreementV5Package();
  return {
    ...primal,
    seedKey: "qa-primal-multi-signing-fixture-v1",
    clientSlug: "qa-primal-multi-signing-client",
    clientDisplayName: "Primal QA Multi-Entity (fixture)",
    title: "QA — Primal Multi-Entity Strategic Agreement (signing certification)",
    reviewStatusLabel: "QA fixture — multi-entity signing certification only",
    portalReviewEnabled: false,
    signingConfigured: true,
    founderCommercialTermsApproved: true,
    executionWorkflowEnabled: true,
    executionReleaseBlockers: [],
    multiClientPartyExecution: true,
    preExecutionReconciliation: "QA fixture — not for client delivery.",
    priorVersions: [],
  };
}

export function composePrimalMultiSigningQaContractBody(): string {
  const pkg = buildPrimalMultiSigningQaPackage();
  return composeStrategicMasterAgreementBody(pkg);
}