import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { StrategicAgreementSchedule, StrategicMasterAgreementPackage } from "../types";
import {
  PRIMAL_COMMERCIAL_MILESTONES,
  PRIMAL_STRATEGIC_AGREEMENT_TITLE,
  PRIMAL_V3_ARCHIVE_REFERENCE,
} from "../primal-v4-draft";
import { PRIMAL_V4_SOURCE_DOCUMENT_PATH } from "../primal-v4-content";
import { PRIMAL_V5_SOURCE_DOCUMENT_PATH } from "./primal-v5-content";
import {
  PRIMAL_V58_EXECUTION_BLOCK,
  PRIMAL_V58_EXECUTION_RELEASE_BLOCKERS,
  PRIMAL_V58_FOUNDER_INTERNAL_CHECKLIST,
  PRIMAL_V58_LEGAL_REVIEW_BLOCKERS,
  PRIMAL_V58_MASTER_ARTICLES,
  PRIMAL_V58_PRE_EXECUTION_FOUNDER,
  PRIMAL_V58_SCHEDULES,
  PRIMAL_V58_SOURCE_DOCUMENT_PATH,
} from "./primal-v58-content";
import { PRIMAL_TECHNOLOGY_MODULES } from "./technology-inventory";

export const PRIMAL_STRATEGIC_AGREEMENT_V5_SEED_KEY =
  "primal-motorsports-master-strategic-v5";

export function readPrimalV5SourceSha256(rootDir = process.cwd()): string {
  const path = join(rootDir, PRIMAL_V58_SOURCE_DOCUMENT_PATH);
  if (!existsSync(path)) {
    return createHash("sha256").update(`pending:${PRIMAL_V58_SOURCE_DOCUMENT_PATH}`).digest("hex");
  }
  const buf = readFileSync(path);
  return createHash("sha256").update(buf).digest("hex");
}

function toSchedules(): StrategicAgreementSchedule[] {
  return PRIMAL_V58_SCHEDULES.map((row) => ({
    id: row.id as StrategicAgreementSchedule["id"],
    title: row.title,
    sections: [{ paragraphs: [row.body] }],
  }));
}

export function buildPrimalStrategicAgreementV5Package(
  rootDir = process.cwd(),
): StrategicMasterAgreementPackage {
  return {
    schemaVersion: 1,
    seedKey: PRIMAL_STRATEGIC_AGREEMENT_V5_SEED_KEY,
    agreementVersion: "5.8",
    reviewStatusLabel: "V5.8 publication execution copy",
    multiClientPartyExecution: true,
    clientSlug: "primal-motorsports",
    clientDisplayName: "Primal Motorsports",
    title: PRIMAL_STRATEGIC_AGREEMENT_TITLE,
    portalReviewEnabled: false,
    signingConfigured: false,
    sourceDocument: {
      path: PRIMAL_V58_SOURCE_DOCUMENT_PATH,
      contentSha256: readPrimalV5SourceSha256(rootDir),
    },
    priorVersions: [
      {
        version: "5.7",
        status: "archived-not-approved-for-execution",
        archiveReference: "docs/legal-sources/primal-strategic-agreement-v5.7.md",
      },
      {
        version: "5.6",
        status: "archived-not-approved-for-execution",
        archiveReference: "docs/legal-sources/primal-strategic-agreement-v5.6.md",
      },
      {
        version: "5.5",
        status: "archived-not-approved-for-execution",
        archiveReference: "docs/legal-sources/primal-strategic-agreement-v5.5.md",
      },
      {
        version: "5.4",
        status: "archived-not-approved-for-execution",
        archiveReference: "docs/legal-sources/primal-strategic-agreement-v5.4.md",
      },
      {
        version: "5.3",
        status: "archived-not-approved-for-execution",
        archiveReference: "docs/legal-sources/primal-strategic-agreement-v5.3.md",
      },
      {
        version: "5.2",
        status: "archived-not-approved-for-execution",
        archiveReference: "docs/legal-sources/primal-strategic-agreement-v5.2.md",
      },
      {
        version: "5.1",
        status: "archived-not-approved-for-execution",
        archiveReference: PRIMAL_V5_SOURCE_DOCUMENT_PATH,
      },
      {
        version: "4.0",
        status: "archived-not-approved-for-execution",
        archiveReference: PRIMAL_V4_SOURCE_DOCUMENT_PATH,
      },
      {
        version: "3.0",
        status: "superseded-placeholder-archive",
        archiveReference: PRIMAL_V3_ARCHIVE_REFERENCE,
      },
    ],
    masterArticles: PRIMAL_V58_MASTER_ARTICLES,
    preExecutionReconciliation: PRIMAL_V58_PRE_EXECUTION_FOUNDER,
    executionBlock: PRIMAL_V58_EXECUTION_BLOCK,
    legalReviewBlockers: [...PRIMAL_V58_LEGAL_REVIEW_BLOCKERS],
    executionReleaseBlockers: [...PRIMAL_V58_EXECUTION_RELEASE_BLOCKERS],
    founderInternalChecklist: [...PRIMAL_V58_FOUNDER_INTERNAL_CHECKLIST],
    founderCommercialTermsApproved: false,
    executionWorkflowEnabled: false,
    commercialMilestones: PRIMAL_COMMERCIAL_MILESTONES,
    commercial: {
      annualStrategicServicesUsd: 24_000,
      initialTermMonths: 12,
      termStartDate: "2026-11-25",
      termEndDate: "2027-11-24",
      proposedEffectiveDate: "2026-11-25",
      installments: [
        {
          label: "First installment",
          amountUsd: 12_000,
          dueDescription:
            "Recorded as paid (Stripe invoice PRIMAL-0024; $0 remaining as of 2026-12-08). Signing this Agreement does not constitute payment.",
          contingentOnRenewal: false,
          paymentStatus: "paid-verified-stripe",
          stripeInvoiceNumber: "PRIMAL-0024",
          stripeInvoiceId: "in_1UfiTjH7v7C2pv8kPp1njRAa",
        },
        {
          label: "Second installment",
          amountUsd: 12_000,
          dueDescription: "Due May 25, 2027 (service period May 25 through November 24, 2027)",
          contingentOnRenewal: false,
          paymentStatus: "stripe-draft-not-issued",
          stripeInvoiceId: "in_1UitzyH7v7C2pv8kx5wFVxTo",
          plannedIssuanceDate: "2027-05-10",
          dueDate: "2027-05-25",
          salesTaxUsd: 0,
          autoFinalize: false,
          autoCharge: false,
        },
      ],
      initialDevelopmentAllocationHours: 120,
      initialDevelopmentAllocationNote:
        "Initial six months: up to 120 dedicated engineering hours with transparent tracking (Schedule B).",
      secondDevelopmentEntitlementNote:
        "Months seven through twelve: up to 80 additional dedicated engineering hours under mutual written allocation (Schedule B).",
      googleAds: {
        includedDuringInitialTerm: true,
        managementFeeDuringInitialTerm:
          "Included without additional management fee throughout the initial twelve-month term for existing authorized campaigns.",
        advertisingSpendBaselinePerDayUsd: 60,
        advertisingSpendPayer: "Primal Motorsports (direct platform spend)",
        complimentaryRenewalAutomatic: false,
        expandedScopeNote:
          "Materially expanded campaigns, new locations, and other platforms require separately approved scope.",
      },
      invoiceAccommodations: [
        {
          reference: "JMENWKFQ-0021",
          amountUsd: 1_750,
          status: "void-completed",
          description:
            "Black Friday landing page and advertising setup (void authorized Dec 8, 2026)",
        },
        {
          reference: "PRIMAL-0022",
          amountUsd: 4_500,
          status: "void-completed",
          description: "Stripe integration (void authorized Dec 8, 2026)",
        },
      ],
      combinedAccommodationUsd: 6_250,
    },
    softwareFramework: [
      {
        key: "strategic-services",
        clientSummary: "Ongoing strategic partnership services under Schedules A and F.",
      },
      {
        key: "included-development",
        clientSummary: "Dedicated development within approved allocation (Schedule B).",
      },
      {
        key: "additional-approved-development",
        clientSummary: "Beyond-allocation work requires written scope and pricing.",
      },
      {
        key: "foundational-software-access",
        clientSummary: "Primal OS and Driver Portal internal-use rights during the initial term (Schedule D).",
      },
      {
        key: "advanced-software-modules",
        clientSummary: "Core, Professional and Enterprise editions may be offered under separate terms.",
      },
      {
        key: "recurring-software-licensing",
        clientSummary: "Post-term hosted access requires renewal or separate license.",
      },
      {
        key: "perpetual-internal-use-licensing",
        clientSummary: "Only where expressly agreed in a separate signed instrument.",
      },
      {
        key: "dedicated-deployments",
        clientSummary: "Scoped separately from shared platform services.",
      },
      {
        key: "source-code-access",
        clientSummary: "Not granted except under explicit written terms.",
      },
      {
        key: "intellectual-property-acquisition",
        clientSummary: "Requires separate transaction; KXD retains reusable technology (Schedule C).",
      },
      {
        key: "location-based-licensing",
        clientSummary: "P1 and additional locations require location addenda (Schedule G).",
      },
    ],
    expansion: {
      p1FloridaLabel: "P1 — West Palm Beach, Florida area",
      p1FloridaStatus: "planned-expansion-opportunity",
      locationAddendumTopics: [
        "Authorized operating entity",
        "Authorized locations",
        "Website and digital launch services",
        "Marketing and advertising",
        "Implementation fees",
        "Recurring services",
        "Software entitlements",
        "Infrastructure requirements",
        "Registration and payment integrations",
        "Training and support",
        "Enterprise functionality",
      ],
    },
    schedules: toSchedules(),
    developmentGovernance: {
      categories: [
        "existing-contractual-commitment",
        "routine-maintenance",
        "defect-correction",
        "included-engineering",
        "kxd-proprietary-product-investment",
        "additional-client-specific-development",
        "premium-software-capability",
        "additional-location-implementation",
      ],
      trackedItems: PRIMAL_TECHNOLOGY_MODULES.map((m) => ({
        id: m.id,
        title: m.name,
        category:
          m.historicalCommitment === "documented-in-v4-schedule-b"
            ? ("existing-contractual-commitment" as const)
            : m.status === "proposed"
              ? ("additional-location-implementation" as const)
              : ("included-engineering" as const),
        approvedScopeNote: m.notes,
        hoursBudget: null,
        status:
          m.status === "production-implemented"
            ? ("active" as const)
            : m.status === "proposed"
              ? ("pending-authorization" as const)
              : ("planned" as const),
        agreementVersion: "5.0",
      })),
    },
  };
}