/**
 * Page architecture taxonomy for scalable product migration.
 * Routes inherit canonical primitives when zone + architecture match.
 */

export type ProductPageArchitecture =
  | "overview-dashboard"
  | "record-directory"
  | "record-detail"
  | "financial-workspace"
  | "form-editor"
  | "activity-scheduling"
  | "settings-preferences"
  | "portal-experience"
  | "authentication"
  | "transactional-document"
  | "signature-screen"
  | "secondary-overlay"
  | "other";

const ARCHITECTURE_RULES: { architecture: ProductPageArchitecture; test: RegExp }[] = [
  { architecture: "signature-screen", test: /^\/admin\/operations\/today$/ },
  { architecture: "signature-screen", test: /^\/admin\/sales$/ },
  { architecture: "authentication", test: /\/login|\/auth|sign-in|sign-up|recover|welcome/ },
  { architecture: "portal-experience", test: /^\/portal\// },
  { architecture: "transactional-document", test: /^\/(proposal|contract)\// },
  { architecture: "financial-workspace", test: /\/(accounts|money-moves|payroll|finance|compensation|earnings)/ },
  { architecture: "form-editor", test: /\/(new|edit|builder|template)/ },
  { architecture: "record-detail", test: /\/\[[^\]]+\]/ },
  { architecture: "activity-scheduling", test: /\/(meetings|follow-ups|time|schedule|calendar|brief|focus|review)/ },
  { architecture: "settings-preferences", test: /\/(settings|integrations|onboarding)/ },
  { architecture: "record-directory", test: /\/(clients|leads|prospects|documents|reports|work|proposals)$/ },
  { architecture: "overview-dashboard", test: /\/(operations|staff|sales|work|intelligence|platform)$/ },
];

export function resolveProductPageArchitecture(path: string): ProductPageArchitecture {
  for (const rule of ARCHITECTURE_RULES) {
    if (rule.test.test(path)) return rule.architecture;
  }
  return "other";
}

/** Zones where shared product-aware operations primitives apply (inside product shell). */
export const CANONICAL_PRIMITIVE_ZONES = new Set([
  "founder-operations",
  "staff-operations",
  "work-engine",
  "commercial",
  "training",
  "connect",
]);

export function usesCanonicalOperationsPrimitives(path: string, zone: string): boolean {
  if (!CANONICAL_PRIMITIVE_ZONES.has(zone)) return false;
  if (path === "/admin/operations/today" || path === "/admin/sales") return true;
  return true;
}