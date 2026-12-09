import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { StrategicAgreementSchedule, StrategicMasterAgreementPackage } from "./types";
import {
  PRIMAL_V4_EXECUTION_BLOCK,
  PRIMAL_V4_LEGAL_REVIEW_BLOCKERS,
  PRIMAL_V4_MASTER_ARTICLES,
  PRIMAL_V4_PRE_EXECUTION,
  PRIMAL_V4_SCHEDULES,
  PRIMAL_V4_SOURCE_DOCUMENT_PATH,
} from "./primal-v4-content";

export const PRIMAL_STRATEGIC_AGREEMENT_SEED_KEY = "primal-motorsports-master-strategic-v4";
export const PRIMAL_STRATEGIC_AGREEMENT_TITLE =
  "Master Strategic Services & Proprietary Technology Agreement";

export const PRIMAL_V3_ARCHIVE_REFERENCE =
  "docs/legal-sources/primal-strategic-agreement-v3-schedules-archive.ts.txt";

export function readPrimalV4SourceSha256(rootDir = process.cwd()): string {
  const path = join(rootDir, PRIMAL_V4_SOURCE_DOCUMENT_PATH);
  const buf = readFileSync(path);
  return createHash("sha256").update(buf).digest("hex");
}

function toSchedules(): StrategicAgreementSchedule[] {
  return PRIMAL_V4_SCHEDULES.map((row) => ({
    id: row.id as StrategicAgreementSchedule["id"],
    title: row.title,
    sections: [{ paragraphs: [row.body] }],
  }));
}

export const PRIMAL_COMMERCIAL_MILESTONES = [
  {
    date: "2027-04-25",
    label: "Prepare six-month review",
    kind: "proposed-calendar" as const,
    contractualObligation: false,
  },
  {
    date: "2027-05-03",
    label: "Confirm review with JB",
    kind: "proposed-calendar" as const,
    contractualObligation: false,
  },
  {
    date: "2027-05-10",
    label: "Strategic review and planned invoice issuance",
    kind: "proposed-calendar" as const,
    contractualObligation: false,
  },
  {
    date: "2027-05-18",
    label: "Payment reminder",
    kind: "proposed-calendar" as const,
    contractualObligation: false,
  },
  {
    date: "2027-05-25",
    label: "Second installment due and second service period begins",
    kind: "contractual-reference" as const,
    contractualObligation: true,
  },
  {
    date: "2027-09-25",
    label: "Prepare renewal and licensing proposal",
    kind: "proposed-calendar" as const,
    contractualObligation: false,
  },
  {
    date: "2027-10-25",
    label: "Annual strategic review",
    kind: "contractual-reference" as const,
    contractualObligation: false,
  },
  {
    date: "2027-11-10",
    label: "Renewal execution target",
    kind: "proposed-calendar" as const,
    contractualObligation: false,
  },
  {
    date: "2027-11-24",
    label: "Initial agreement term concludes",
    kind: "contractual-reference" as const,
    contractualObligation: true,
  },
];

export function buildPrimalStrategicAgreementV4Package(
  rootDir = process.cwd(),
): StrategicMasterAgreementPackage {
  return {
    schemaVersion: 1,
    seedKey: PRIMAL_STRATEGIC_AGREEMENT_SEED_KEY,
    agreementVersion: "4.0",
    reviewStatusLabel: "Draft — Pending Legal Review",
    clientSlug: "primal-motorsports",
    clientDisplayName: "Primal Motorsports",
    title: PRIMAL_STRATEGIC_AGREEMENT_TITLE,
    portalReviewEnabled: false,
    signingConfigured: false,
    sourceDocument: {
      path: PRIMAL_V4_SOURCE_DOCUMENT_PATH,
      contentSha256: readPrimalV4SourceSha256(rootDir),
    },
    priorVersions: [
      {
        version: "3.0",
        status: "superseded-placeholder-archive",
        archiveReference: PRIMAL_V3_ARCHIVE_REFERENCE,
      },
    ],
    masterArticles: PRIMAL_V4_MASTER_ARTICLES,
    preExecutionReconciliation: PRIMAL_V4_PRE_EXECUTION,
    executionBlock: PRIMAL_V4_EXECUTION_BLOCK,
    legalReviewBlockers: [...PRIMAL_V4_LEGAL_REVIEW_BLOCKERS],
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
          dueDescription: "Upon execution (verified paid in Stripe)",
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
        "Initial six-month allocation up to 120 hours with transparent tracking (Schedule B).",
      secondDevelopmentEntitlementNote:
        "Second six-month allocation [confirm before execution].",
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
          status: "open-pending-execution",
          description: "Black Friday landing page and advertising setup",
        },
        {
          reference: "PRIMAL-0022",
          amountUsd: 4_500,
          status: "open-pending-execution",
          description: "Stripe integration",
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
      trackedItems: [],
    },
  };
}