/**
 * Desktop smoke pass/warn routes → engineering visual verification registry.
 */
import fs from "node:fs";
import path from "node:path";

const REPORT = path.join(process.cwd(), "storage/qa/product-route-certification/latest-report.json");
const OUT = path.join(process.cwd(), "docs/generated/product-engineering-route-cert.json");

function main(): void {
  if (!fs.existsSync(REPORT)) {
    console.error(`Missing ${REPORT}. Run npm run verify:product-applicable-routes first.`);
    process.exit(1);
  }

  const report = JSON.parse(fs.readFileSync(REPORT, "utf8")) as {
    summary?: { capturedAt?: string; shotDir?: string };
    results: Array<{ path?: string; status?: string; viewport?: string }>;
  };

  const paths = new Set<string>();
  for (const row of report.results) {
    if (row.viewport !== "desktop" || !row.path) continue;
    if (row.status === "pass" || row.status === "warn") {
      paths.add(row.path);
    }
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    sourceCapturedAt: report.summary?.capturedAt ?? null,
    sourceShotDir: report.summary?.shotDir ?? null,
    engineeringVerifiedRouteTemplates: [...paths].sort(),
    note:
      "Per-route engineering verification from isolated desktop smoke. Not founder signature approval.",
  };

  fs.writeFileSync(OUT, JSON.stringify(payload, null, 2));
  console.log(`Wrote ${OUT} (${paths.size} routes)`);
}

main();