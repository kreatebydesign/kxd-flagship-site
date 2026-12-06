import type { StrategicMasterAgreementPackage } from "../types";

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