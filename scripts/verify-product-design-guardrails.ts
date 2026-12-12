/**
 * Repository guardrails for KXD signature product design.
 * Fails CI/local verify when forbidden product language or deprecated shell imports appear.
 */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = process.cwd();

const TERM_SCAN_DIRS = ["app/admin", "components/admin"] as const;
const FILE_SCAN_DIRS = ["components/os/product", "components/admin/product", "design-system/os/product"] as const;

/** Shrink this list as legacy surfaces migrate to signature product copy. */
const TERM_DEBT_PREFIX_ALLOWLIST = [
  "app/admin/operations/(studio)/client-command/",
  "components/admin/sales/signature-v2/",
  "components/admin/sales/signature/",
  "components/admin/operations/client-command/",
] as const;

const FORBIDDEN_UI_TERMS: { pattern: RegExp; label: string }[] = [
  { pattern: /\bCommand Center\b/i, label: "Command Center" },
  { pattern: /\bCommand Hub\b/i, label: "Command Hub" },
  { pattern: /\bControl Hub\b/i, label: "Control Hub" },
  { pattern: /\bMission Control\b/i, label: "Mission Control" },
  { pattern: /\bOpportunity Radar\b/i, label: "Opportunity Radar" },
];

/** Canonical product layers must not import legacy shells. */
const PRODUCT_CANONICAL_PREFIXES = [
  "components/os/product/",
  "components/admin/product/",
  "design-system/os/product/",
] as const;

const LEGACY_SHELL_IMPORTS = ["StudioOperationsChrome", "FounderHybridSidebarNav"] as const;

function listSourceFiles(dir: string): string[] {
  const raw = execSync(
    `find "${path.join(ROOT, dir)}" \\( -name "*.tsx" -o -name "*.ts" -o -name "*.css" \\) ! -path "*/node_modules/*"`,
    { encoding: "utf8" },
  );
  return raw.trim().split("\n").filter(Boolean);
}

function rel(file: string): string {
  return path.relative(ROOT, file);
}

function isCanonicalProductPath(fileRel: string): boolean {
  return PRODUCT_CANONICAL_PREFIXES.some((prefix) => fileRel.startsWith(prefix));
}

function main(): void {
  const errors: string[] = [];

  if (!fs.existsSync(path.join(ROOT, "docs/KXD-PRODUCT-DESIGN-STANDARD.md"))) {
    errors.push("Missing docs/KXD-PRODUCT-DESIGN-STANDARD.md (canonical design reference).");
  }

  const termFiles = TERM_SCAN_DIRS.flatMap((d) =>
    fs.existsSync(path.join(ROOT, d)) ? listSourceFiles(d) : [],
  );
  const canonicalFiles = FILE_SCAN_DIRS.flatMap((d) =>
    fs.existsSync(path.join(ROOT, d)) ? listSourceFiles(d) : [],
  );

  for (const file of termFiles) {
    const fileRel = rel(file);
    if (fileRel.includes(".test.") || fileRel.includes("__tests__")) continue;
    if (TERM_DEBT_PREFIX_ALLOWLIST.some((p) => fileRel.includes(p))) continue;
    if (!fileRel.endsWith(".tsx")) continue;
    const text = fs.readFileSync(file, "utf8");
    for (const term of FORBIDDEN_UI_TERMS) {
      if (term.pattern.test(text)) {
        errors.push(`${fileRel}: forbidden user-facing term "${term.label}"`);
      }
    }
  }

  for (const file of canonicalFiles) {
    const fileRel = rel(file);
    if (fileRel.includes(".test.") || fileRel.includes("__tests__")) continue;
    if (!fileRel.endsWith(".tsx")) continue;
    const text = fs.readFileSync(file, "utf8");

    if (isCanonicalProductPath(fileRel)) {
      if (fileRel === "components/os/product/AdminProductDocumentLayout.tsx") continue;
      for (const imp of LEGACY_SHELL_IMPORTS) {
        if (text.includes(imp)) {
          errors.push(`${fileRel}: legacy shell import "${imp}" in canonical product layer`);
        }
      }
    }
  }

  const matrix = path.join(ROOT, "docs/generated/product-route-coverage.json");
  if (!fs.existsSync(matrix)) {
    errors.push(
      "Missing docs/generated/product-route-coverage.json — run npm run generate:product-route-coverage",
    );
  }

  if (errors.length > 0) {
    console.error("Product design guardrails failed:\n");
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  console.log("Product design guardrails OK.");
}

main();