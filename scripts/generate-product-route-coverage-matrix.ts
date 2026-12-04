/**
 * Durable route coverage matrix for KXD signature product unification.
 * Writes JSON + markdown under docs/generated/.
 */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const APP_ROOT = path.join(process.cwd(), "app");

type ShellTier =
  | "product-founder"
  | "product-staff"
  | "product-sales"
  | "product-work"
  | "product-training"
  | "product-founder-operations"
  | "portal"
  | "auth"
  | "public-site"
  | "transactional"
  | "payload-admin"
  | "other";

type PageTier = "signature-screen" | "signature-bridge" | "legacy" | "n/a";

type RouteRow = {
  path: string;
  shellTier: ShellTier;
  roleHint: string;
  pageTier: PageTier;
  migrationStatus: "verified" | "shell-only" | "unmigrated" | "out-of-scope";
  visualVerified: boolean;
  notes?: string;
};

const SIGNATURE_SCREEN_PREFIXES = [
  "/admin/operations/today",
  "/admin/sales",
] as const;

function pagePaths(): string[] {
  const raw = execSync(`find "${APP_ROOT}" -name page.tsx`, { encoding: "utf8" });
  return raw
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((file) => {
      const rel = path.relative(APP_ROOT, file).replace(/\/page\.tsx$/, "");
      const segments = rel.split(path.sep).filter((s) => s && !s.startsWith("("));
      return "/" + segments.join("/");
    })
    .sort();
}

function classify(route: string): RouteRow {
  let shellTier: ShellTier = "other";
  let roleHint = "mixed";
  let pageTier: PageTier = "legacy";
  let migrationStatus: RouteRow["migrationStatus"] = "unmigrated";
  let visualVerified = false;
  let notes: string | undefined;

  if (route.startsWith("/admin/operations/staff")) {
    shellTier = "product-staff";
    roleHint = "staff";
    pageTier = "signature-bridge";
    migrationStatus = "shell-only";
  } else if (route.startsWith("/admin/operations")) {
    shellTier = "product-founder-operations";
    roleHint = "founder";
    pageTier = "signature-bridge";
    migrationStatus = "shell-only";
  } else if (route.startsWith("/admin/sales")) {
    shellTier = "product-sales";
    roleHint = "founder";
    pageTier = "signature-bridge";
    migrationStatus = "shell-only";
  } else if (route.startsWith("/admin/work")) {
    shellTier = "product-work";
    roleHint = "founder";
    pageTier = "signature-bridge";
    migrationStatus = "shell-only";
  } else if (route.startsWith("/admin/training")) {
    shellTier = "product-training";
    roleHint = "staff, founder";
    pageTier = "legacy";
    migrationStatus = "shell-only";
  } else if (route.startsWith("/admin/connect")) {
    shellTier = "other";
    roleHint = "staff";
    pageTier = "legacy";
    notes = "Standalone connect chrome; not yet on product tokens";
  } else if (route.startsWith("/admin")) {
    shellTier = "payload-admin";
    roleHint = "admin";
    pageTier = "n/a";
    migrationStatus = "out-of-scope";
    notes = "Payload CMS admin";
  } else if (route.startsWith("/portal")) {
    shellTier = "portal";
    roleHint = "client, partner";
    pageTier = "legacy";
  } else if (route.includes("login") || route.includes("auth") || route.includes("sign")) {
    shellTier = "auth";
    roleHint = "unauthenticated";
    pageTier = "legacy";
  } else if (route.startsWith("/proposal") || route.startsWith("/contract")) {
    shellTier = "transactional";
    roleHint = "client";
    pageTier = "legacy";
  } else {
    shellTier = "public-site";
    roleHint = "public";
    pageTier = "legacy";
    migrationStatus = "out-of-scope";
  }

  for (const sig of SIGNATURE_SCREEN_PREFIXES) {
    if (route === sig || (sig === "/admin/sales" && route === "/admin/sales")) {
      pageTier = "signature-screen";
      migrationStatus = "verified";
      visualVerified = route === "/admin/operations/today" || route === "/admin/sales";
      break;
    }
  }

  if (route === "/admin/sales/discover") {
    pageTier = "signature-bridge";
    migrationStatus = "shell-only";
    notes = "ProductSalesPageShell; table uses signature tokens";
  }

  return {
    path: route,
    shellTier,
    roleHint,
    pageTier,
    migrationStatus,
    visualVerified,
    notes,
  };
}

function toMarkdown(rows: RouteRow[], generatedAt: string): string {
  const counts = rows.reduce(
    (acc, r) => {
      acc.total += 1;
      if (r.migrationStatus === "verified") acc.verified += 1;
      if (r.migrationStatus === "shell-only") acc.shellOnly += 1;
      if (r.migrationStatus === "unmigrated") acc.unmigrated += 1;
      return acc;
    },
    { total: 0, verified: 2, shellOnly: 0, unmigrated: 0 },
  );

  counts.verified = rows.filter((r) => r.migrationStatus === "verified").length;
  counts.shellOnly = rows.filter((r) => r.migrationStatus === "shell-only").length;
  counts.unmigrated = rows.filter((r) => r.migrationStatus === "unmigrated").length;

  const lines = [
    "# KXD OS product route coverage matrix",
    "",
    `Generated: ${generatedAt}`,
    "",
    "Approved reference: tag `kxd-signature-design-approved-20261203` (commit `d187e100`).",
    "",
    "## Summary",
    "",
    `| Metric | Count |`,
    `|--------|------:|`,
    `| Routes discovered | ${counts.total} |`,
    `| Signature screens (visual verified) | ${rows.filter((r) => r.visualVerified).length} |`,
    `| Product shell, legacy page (bridge) | ${counts.shellOnly} |`,
    `| Unmigrated | ${counts.unmigrated} |`,
    "",
    "Isolated dev (`KXD_SALES_DEV_ISOLATED=1`) activates `html.kxd-product-experience` by default.",
    "",
    "## Matrix",
    "",
    "| Route | Shell | Roles | Page tier | Status | Visual QA | Notes |",
    "|-------|-------|-------|-----------|--------|-----------|-------|",
  ];

  for (const r of rows) {
    lines.push(
      `| \`${r.path}\` | ${r.shellTier} | ${r.roleHint} | ${r.pageTier} | ${r.migrationStatus} | ${r.visualVerified ? "yes" : "no"} | ${r.notes ?? ""} |`,
    );
  }

  lines.push("", "## Interpretation", "");
  lines.push(
    "- **verified**: Founder-approved signature screen with Playwright capture in isolated dev.",
  );
  lines.push(
    "- **shell-only**: Canonical product shell + legacy bridge CSS; page markup not yet bespoke.",
  );
  lines.push("- **unmigrated**: No product shell or tokens on this surface yet.");
  lines.push("");
  lines.push("Do not claim application-wide completion while unmigrated routes remain.");

  return lines.join("\n");
}

function main(): void {
  const routes = pagePaths();
  const generatedAt = new Date().toISOString();
  const rows = routes.map(classify);

  const outDir = path.join(process.cwd(), "docs/generated");
  fs.mkdirSync(outDir, { recursive: true });

  const jsonPath = path.join(outDir, "product-route-coverage.json");
  fs.writeFileSync(
    jsonPath,
    JSON.stringify(
      {
        generatedAt,
        approvedTag: "kxd-signature-design-approved-20261203",
        approvedCommit: "d187e100",
        count: rows.length,
        summary: {
          visualVerified: rows.filter((r) => r.visualVerified).length,
          shellOnly: rows.filter((r) => r.migrationStatus === "shell-only").length,
          unmigrated: rows.filter((r) => r.migrationStatus === "unmigrated").length,
        },
        routes: rows,
      },
      null,
      2,
    ),
  );

  const mdPath = path.join(process.cwd(), "docs/KXD-PRODUCT-ROUTE-COVERAGE.md");
  fs.writeFileSync(mdPath, toMarkdown(rows, generatedAt));

  console.log(`Wrote ${rows.length} routes to ${jsonPath} and ${mdPath}`);
}

main();