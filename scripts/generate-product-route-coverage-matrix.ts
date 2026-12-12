/**
 * Reconciled route coverage matrix — pages, exclusions, API inventory.
 */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import {
  getRouteArchitecture,
  isProductComposedRoute,
  PRODUCT_COMPOSED_EXACT,
  resolveVisualVerificationKind,
} from "../lib/design-system/product-composed-routes";

const APP_ROOT = path.join(process.cwd(), "app");

export type MigrationStatus =
  | "composed-verified"
  | "composed-pending-visual"
  | "shell-only"
  | "unmigrated"
  | "excluded";

type RouteRow = {
  path: string;
  kind: "page" | "excluded";
  zone: string;
  architecture: string;
  roleHint: string;
  migrationStatus: MigrationStatus;
  visualVerified: boolean;
  visualVerificationKind: "founder" | "engineering" | "pending" | "excluded";
  notes?: string;
};

const PUBLIC_MARKETING_PREFIXES = [
  "/",
  "/about",
  "/work",
  "/contact",
  "/services",
  "/insights",
  "/blog",
  "/careers",
  "/privacy",
  "/terms",
  "/junior-creators",
  "/showroom",
  "/industries",
  "/investment",
  "/capabilities",
  "/process",
  "/studio",
] as const;

/** Marketing / public-site pages outside KXD OS product chrome (explicit reconcile). */
const PUBLIC_MARKETING_EXACT = new Set([
  "/os",
  "/platforms",
  "/pricing",
  "/privacy-policy",
  "/terms-and-conditions",
  "/start-project",
  "/website-audit",
  "/primal-leadership-progress-print",
]);

function normalizeRouteFromPageFile(file: string): string {
  const rel = path.relative(APP_ROOT, file).replace(/\/page\.tsx$/, "");
  const segments = rel.split(path.sep).filter((s) => s && !s.startsWith("("));
  return "/" + segments.join("/");
}

function listPages(): string[] {
  const raw = execSync(`find "${APP_ROOT}" -name page.tsx`, { encoding: "utf8" });
  return raw
    .trim()
    .split("\n")
    .filter(Boolean)
    .map(normalizeRouteFromPageFile)
    .sort();
}

function listApiRoutes(): string[] {
  const raw = execSync(`find "${APP_ROOT}" -name route.ts`, { encoding: "utf8" });
  return raw
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((file) => {
      const rel = path.relative(APP_ROOT, file).replace(/\/route\.ts$/, "");
      const segments = rel.split(path.sep).filter((s) => s && !s.startsWith("("));
      return "/" + segments.join("/");
    })
    .sort();
}

function isPublicMarketing(route: string): boolean {
  if (route === "/") return true;
  return PUBLIC_MARKETING_PREFIXES.some(
    (p) => p !== "/" && (route === p || route.startsWith(`${p}/`)),
  );
}

function classifyPage(route: string): RouteRow {
  let zone = "other";
  let roleHint = "mixed";
  let migrationStatus: MigrationStatus = "unmigrated";
  let visualVerified = false;
  let notes: string | undefined;

  const architecture = getRouteArchitecture(route);

  if (route === "/admin/[[...segments]]") {
    return {
      path: route,
      kind: "excluded",
      zone: "payload-cms",
      architecture,
      roleHint: "admin",
      migrationStatus: "excluded",
      visualVerified: false,
      visualVerificationKind: "excluded",
      notes: "Payload CMS admin UI (not KXD OS product chrome)",
    };
  }

  if (
    isPublicMarketing(route) ||
    PUBLIC_MARKETING_EXACT.has(route) ||
    route.startsWith("/website-audit/")
  ) {
    return {
      path: route,
      kind: "excluded",
      zone: "public-marketing",
      architecture,
      roleHint: "public",
      migrationStatus: "excluded",
      visualVerified: false,
      visualVerificationKind: "excluded",
      notes: "Kreate marketing site — out of KXD OS product unification scope",
    };
  }

  if (route.startsWith("/admin/operations/staff")) {
    zone = "staff-operations";
    roleHint = "staff";
  } else if (route.startsWith("/admin/operations")) {
    zone = "founder-operations";
    roleHint = "founder";
  } else if (route.startsWith("/admin/sales")) {
    zone = "commercial";
    roleHint = "founder";
  } else if (route.startsWith("/admin/work")) {
    zone = "work-engine";
    roleHint = "founder";
  } else if (route.startsWith("/admin/training")) {
    zone = "training";
    roleHint = "staff, founder";
  } else if (route.startsWith("/admin/connect")) {
    zone = "connect";
    roleHint = "staff";
  } else if (route.startsWith("/portal")) {
    zone = "client-portal";
    roleHint = "client, partner";
  } else if (route.includes("/login") || route.includes("/auth") || route.includes("/sign-in")) {
    zone = "authentication";
    roleHint = "unauthenticated";
  } else if (route.startsWith("/proposal") || route.startsWith("/contract")) {
    zone = "transactional";
    roleHint = "client";
    notes = "Customer-facing document flow — product-family tokens, no OS rail";
  } else if (route.startsWith("/admin")) {
    zone = "admin-other";
    roleHint = "admin";
    migrationStatus = "excluded";
    notes = "Non-operations admin route";
  }

  const inProductShell =
    route.startsWith("/admin/operations") ||
    route.startsWith("/admin/sales") ||
    route.startsWith("/admin/work") ||
    route.startsWith("/admin/training");

  const visualKind =
    migrationStatus === "excluded"
      ? ("excluded" as const)
      : resolveVisualVerificationKind(route, zone);

  if (isProductComposedRoute(route, zone)) {
    if (visualKind === "founder" || visualKind === "engineering") {
      migrationStatus = "composed-verified";
      visualVerified = true;
      notes =
        visualKind === "founder"
          ? "Founder-approved signature screen"
          : "Engineering verified (architecture family sample captures)";
    } else {
      migrationStatus = "composed-pending-visual";
      visualVerified = false;
      if (!notes) {
        notes = isBespokeRoute(route)
          ? "Bespoke product screen"
          : "Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero)";
      }
    }
  } else if (inProductShell) {
    migrationStatus = "shell-only";
    notes = notes ?? "Legacy markup; not yet on canonical primitives";
  } else if (migrationStatus !== "excluded") {
    migrationStatus = "unmigrated";
  }

  return {
    path: route,
    kind: "page",
    zone,
    architecture,
    roleHint,
    migrationStatus,
    visualVerified,
    visualVerificationKind: visualKind,
    notes,
  };
}

function isBespokeRoute(route: string): boolean {
  return PRODUCT_COMPOSED_EXACT.has(route) || route.startsWith("/admin/sales/meeting-prep/");
}

function summarize(rows: RouteRow[]) {
  const excluded = rows.filter((r) => r.migrationStatus === "excluded");
  const applicable = rows.filter((r) => r.migrationStatus !== "excluded");
  return {
    totalDiscovered: rows.length,
    applicablePages: applicable.length,
    composedVerified: rows.filter((r) => r.migrationStatus === "composed-verified").length,
    composedPendingVisual: rows.filter((r) => r.migrationStatus === "composed-pending-visual")
      .length,
    shellOnly: rows.filter((r) => r.migrationStatus === "shell-only").length,
    unmigrated: rows.filter((r) => r.migrationStatus === "unmigrated").length,
    excluded: excluded.length,
    reconciled:
      rows.filter((r) => r.migrationStatus === "excluded").length +
      rows.filter((r) => r.migrationStatus === "composed-verified").length +
      rows.filter((r) => r.migrationStatus === "composed-pending-visual").length +
      rows.filter((r) => r.migrationStatus === "shell-only").length +
      rows.filter((r) => r.migrationStatus === "unmigrated").length,
  };
}

function toMarkdown(rows: RouteRow[], apiCount: number, generatedAt: string): string {
  const s = summarize(rows);
  const lines = [
    "# KXD OS product route coverage matrix",
    "",
    `Generated: ${generatedAt}`,
    "",
    "Approved reference: tag `kxd-signature-design-approved-20261203` (commit `d187e100`).",
    "",
    "## Reconciled summary",
    "",
    "| Category | Count |",
    "|----------|------:|",
    `| Page routes discovered | ${s.totalDiscovered} |`,
    `| Legitimately excluded (marketing, Payload CMS) | ${s.excluded} |`,
    `| Applicable product pages | ${s.applicablePages} |`,
    `| **Composed + founder verified** | ${s.composedVerified} |`,
    `| **Composed, pending visual QA** | ${s.composedPendingVisual} |`,
    `| Shell-only (bridge CSS — transitional) | ${s.shellOnly} |`,
    `| Unmigrated | ${s.unmigrated} |`,
    `| API route handlers (non-visual) | ${apiCount} |`,
    "",
    `Reconciliation: ${s.reconciled} classified rows = ${s.totalDiscovered} pages.`,
    "",
    "Composed routes registry: `lib/design-system/product-composed-routes.ts`.",
    "",
    "## Status definitions",
    "",
    "- **composed-verified**: Bespoke product UI; Playwright capture matches approved standard.",
    "- **composed-pending-visual**: Bespoke product UI; needs visual QA at 390/768/1440/1920.",
    "- **shell-only**: Product shell only; legacy page markup + bridge CSS (not complete).",
    "- **unmigrated**: No canonical shell or product tokens.",
    "- **excluded**: Public marketing, Payload admin, or non-product surfaces.",
    "",
    "## Matrix",
    "",
    "| Route | Zone | Architecture | Roles | Status | Visual QA | Notes |",
    "|-------|------|--------------|-------|--------|-----------|-------|",
  ];

  for (const r of rows) {
    lines.push(
      `| \`${r.path}\` | ${r.zone} | ${r.architecture} | ${r.roleHint} | ${r.migrationStatus} | ${r.visualVerified ? "yes" : "no"} | ${r.notes ?? ""} |`,
    );
  }

  lines.push("", "## Composed route registry", "", "```", ...[...PRODUCT_COMPOSED_EXACT].sort(), "```", "");
  return lines.join("\n");
}

function main(): void {
  const routes = listPages().map(classifyPage);
  const apiRoutes = listApiRoutes();
  const generatedAt = new Date().toISOString();
  const summary = summarize(routes);

  const outDir = path.join(process.cwd(), "docs/generated");
  fs.mkdirSync(outDir, { recursive: true });

  fs.writeFileSync(
    path.join(outDir, "product-route-coverage.json"),
    JSON.stringify(
      {
        generatedAt,
        approvedTag: "kxd-signature-design-approved-20261203",
        approvedCommit: "d187e100",
        summary: { ...summary, apiRouteHandlers: apiRoutes.length },
        composedRegistry: [...PRODUCT_COMPOSED_EXACT].sort(),
        routes,
      },
      null,
      2,
    ),
  );

  fs.writeFileSync(
    path.join(outDir, "product-api-route-inventory.json"),
    JSON.stringify({ generatedAt, count: apiRoutes.length, paths: apiRoutes }, null, 2),
  );

  fs.writeFileSync(
    path.join(process.cwd(), "docs/KXD-PRODUCT-ROUTE-COVERAGE.md"),
    toMarkdown(routes, apiRoutes.length, generatedAt),
  );

  console.log(
    `Wrote ${routes.length} pages, ${apiRoutes.length} API routes. Composed pending: ${summary.composedPendingVisual}, shell-only: ${summary.shellOnly}, unmigrated: ${summary.unmigrated}`,
  );
}

main();