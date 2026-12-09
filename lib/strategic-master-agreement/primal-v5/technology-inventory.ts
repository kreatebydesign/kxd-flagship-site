/**
 * Primal technology inventory — evidence from kxd-os-primary codebase audit.
 * Founder-only detail; client-facing summary is composed into Schedule B (v5).
 */

export type PrimalTechStatus =
  | "production-implemented"
  | "staging-or-partial"
  | "development"
  | "proposed"
  | "unverified";

export type PrimalOwnershipClass =
  | "kxd-reusable-platform"
  | "client-configured-instance"
  | "client-exclusive-creative"
  | "shared-integration"
  | "requires-founder-confirmation";

export type PrimalTechnologyModule = {
  id: string;
  name: string;
  category: string;
  status: PrimalTechStatus;
  ownership: PrimalOwnershipClass;
  evidencePaths: string[];
  historicalCommitment: "documented-in-v4-schedule-b" | "inferred-only" | "none-identified";
  notes: string;
};

export const PRIMAL_TECHNOLOGY_MODULES: PrimalTechnologyModule[] = [
  {
    id: "website-public",
    name: "Public website and digital presence",
    category: "Public digital",
    status: "production-implemented",
    ownership: "client-exclusive-creative",
    evidencePaths: [
      "lib/content/service-details.ts",
      "lib/inventory/primal-website-source.ts",
      "docs/primal-executive-review/",
    ],
    historicalCommitment: "documented-in-v4-schedule-b",
    notes: "Live and rebuild assets referenced in executive review packs; ongoing management in Schedule A.",
  },
  {
    id: "portal-workspace",
    name: "Primal Client Portal / Connected Workspace",
    category: "Primal OS",
    status: "production-implemented",
    ownership: "kxd-reusable-platform",
    evidencePaths: ["app/(portal)/portal/(app)/", "lib/ces/profile/primal.ts"],
    historicalCommitment: "documented-in-v4-schedule-b",
    notes: "CES modules; entitlements per client profile — not a separate licensed SKU in v4 draft.",
  },
  {
    id: "driver-portal",
    name: "Driver Portal (participant experience)",
    category: "Primal OS",
    status: "staging-or-partial",
    ownership: "kxd-reusable-platform",
    evidencePaths: [
      "public/migrated-assets/executive-review/primal/rebuild-driver-portal.png",
      "docs/founder-review/PRIMAL-STRATEGIC-AGREEMENT-V4-FOUNDER-REVIEW-PACKAGE.md",
    ],
    historicalCommitment: "documented-in-v4-schedule-b",
    notes: "Functional commitments listed in Schedule B; reconcile scope vs 120-hour cap before execution.",
  },
  {
    id: "lead-inbox",
    name: "Lead and inquiry inbox (Lead Command)",
    category: "Operations",
    status: "production-implemented",
    ownership: "kxd-reusable-platform",
    evidencePaths: [
      "app/(portal)/portal/(app)/leads/",
      "components/ces/leads/",
      "lib/client-command/leads/",
    ],
    historicalCommitment: "inferred-only",
    notes: "Client-inquiries ledger; managed-client lead operations Phase 2.",
  },
  {
    id: "registration-payments",
    name: "Registration, enrollment, Stripe checkout",
    category: "Commerce",
    status: "production-implemented",
    ownership: "shared-integration",
    evidencePaths: [
      "migrations/20261117_client_inquiries_registration_payment.ts",
      "lib/client-command/leads/registration-presentation.ts",
    ],
    historicalCommitment: "documented-in-v4-schedule-b",
    notes: "Payment metadata on inquiries; merchant-of-record responsibilities need counsel review.",
  },
  {
    id: "inventory-cms",
    name: "Inventory and vehicle CMS",
    category: "Operations",
    status: "production-implemented",
    ownership: "kxd-reusable-platform",
    evidencePaths: ["app/(portal)/portal/(app)/inventory/"],
    historicalCommitment: "inferred-only",
    notes: "Portal inventory module; website inventory integration separate path.",
  },
  {
    id: "website-workspace",
    name: "Website workspace and CMS requests",
    category: "Public digital",
    status: "production-implemented",
    ownership: "kxd-reusable-platform",
    evidencePaths: ["app/(portal)/portal/(app)/website-workspace/"],
    historicalCommitment: "documented-in-v4-schedule-b",
    notes: "Routine website management under Schedule A capacity.",
  },
  {
    id: "website-review",
    name: "Website review sessions",
    category: "Public digital",
    status: "production-implemented",
    ownership: "kxd-reusable-platform",
    evidencePaths: ["app/(portal)/portal/(app)/website-review/"],
    historicalCommitment: "none-identified",
    notes: "CES website review flow.",
  },
  {
    id: "analytics-reporting",
    name: "Analytics, reports, leadership report",
    category: "Insights",
    status: "production-implemented",
    ownership: "kxd-reusable-platform",
    evidencePaths: [
      "app/(portal)/portal/(app)/analytics/",
      "app/(portal)/portal/(app)/reports/",
      "lib/ces/leadership-report/primal-september-2026.ts",
    ],
    historicalCommitment: "documented-in-v4-schedule-b",
    notes: "Monthly performance reporting referenced in Schedule A (first six months cadence bracket).",
  },
  {
    id: "marketing-google-ads",
    name: "Google Ads and campaign infrastructure",
    category: "Marketing",
    status: "production-implemented",
    ownership: "client-configured-instance",
    evidencePaths: ["docs/primal-executive-review/source-assets/Google Ad Reports/"],
    historicalCommitment: "documented-in-v4-schedule-b",
    notes: "Management included initial term; spend client-funded ($60/day baseline).",
  },
  {
    id: "advanced-school-lead",
    name: "Advanced school lead operations",
    category: "Operations",
    status: "production-implemented",
    ownership: "kxd-reusable-platform",
    evidencePaths: ["lib/primal/advanced-school-lead.ts", "components/ces/leads/PrimalAdvancedSchoolOpsPanel.tsx"],
    historicalCommitment: "inferred-only",
    notes: "Primal-specific operational panel on lead detail.",
  },
  {
    id: "calendar-events",
    name: "Calendar and events",
    category: "Operations",
    status: "production-implemented",
    ownership: "kxd-reusable-platform",
    evidencePaths: ["app/(portal)/portal/(app)/calendar/"],
    historicalCommitment: "documented-in-v4-schedule-b",
    notes:
      "Event management referenced in Driver Portal commitments. Paid scope includes JMENWKFQ-0017 (calendar/reg integration) per Stripe verification 2026-12-05.",
  },
  {
    id: "documents-deliverables",
    name: "Documents, deliverables, assets",
    category: "Operations",
    status: "production-implemented",
    ownership: "kxd-reusable-platform",
    evidencePaths: [
      "app/(portal)/portal/(app)/deliverables/",
      "app/(portal)/portal/(app)/assets/",
    ],
    historicalCommitment: "none-identified",
    notes: "Credentials/waivers may extend via future modules.",
  },
  {
    id: "executive-review",
    name: "Executive review and partnership growth workspace",
    category: "Primal OS",
    status: "production-implemented",
    ownership: "kxd-reusable-platform",
    evidencePaths: ["lib/ces/executive-review/packs/primal-motorsports.ts"],
    historicalCommitment: "none-identified",
    notes: "Founder/client strategic visibility — not client-facing agreement content.",
  },
  {
    id: "multi-location",
    name: "Multi-location / P1 Florida expansion architecture",
    category: "Expansion",
    status: "proposed",
    ownership: "requires-founder-confirmation",
    evidencePaths: ["lib/strategic-master-agreement/primal-v4-content.ts"],
    historicalCommitment: "documented-in-v4-schedule-b",
    notes: "Schedule G — planned opportunity only; no approved P1 deployment.",
  },
];

export function buildClientFacingTechnologyInventorySummary(): string {
  const lines = [
    "The following summarizes major technology and digital capabilities within scope of this Agreement as of the reconciliation draft. Status reflects Kreate by Design's good-faith engineering assessment and is not a warranty of production readiness for every module.",
    "",
    ...PRIMAL_TECHNOLOGY_MODULES.filter((m) => m.status !== "proposed").map(
      (m) =>
        `• ${m.name} (${m.category}): ${statusLabel(m.status)} — ${ownershipLabel(m.ownership)}.`,
    ),
    "",
    "P1 Florida and additional locations require separate location addenda unless expressly included in a verified prior commitment (Schedule G).",
    "The founder-approved detailed inventory and acceptance criteria remain subject to pre-execution reconciliation [attach approved inventory].",
  ];
  return lines.join("\n");
}

export type ClientTechnologyInventoryRow = {
  capability: string;
  category: string;
  status: string;
  configuration: string;
};

export function buildClientFacingTechnologyInventoryTableRows(): ClientTechnologyInventoryRow[] {
  return PRIMAL_TECHNOLOGY_MODULES.filter((m) => m.status !== "proposed").map((m) => ({
    capability: m.name,
    category: m.category,
    status: statusLabel(m.status),
    configuration: ownershipLabel(m.ownership),
  }));
}

function statusLabel(s: PrimalTechStatus): string {
  switch (s) {
    case "production-implemented":
      return "Implemented";
    case "staging-or-partial":
      return "Partial / phased";
    case "development":
      return "In development";
    case "proposed":
      return "Proposed";
    default:
      return "Unverified";
  }
}

function ownershipLabel(o: PrimalOwnershipClass): string {
  switch (o) {
    case "kxd-reusable-platform":
      return "Kreate by Design platform with Primal configuration";
    case "client-exclusive-creative":
      return "Primal branding and client materials";
    case "shared-integration":
      return "Third-party integration layer";
    case "client-configured-instance":
      return "Client-operated instance";
    default:
      return "Subject to founder confirmation";
  }
}