/**
 * Marks architecture families engineering-visual verified from latest route cert captures.
 */
import fs from "node:fs";
import path from "node:path";
import type { ProductPageArchitecture } from "../lib/design-system/product-page-architectures.ts";

const REPORT = path.join(process.cwd(), "storage/qa/product-route-certification/latest-report.json");
const OUT = path.join(process.cwd(), "docs/generated/product-architecture-visual-cert.json");

function main(): void {
  if (!fs.existsSync(REPORT)) {
    console.error("Missing latest-report.json — run verify:product-applicable-routes first.");
    process.exit(1);
  }
  const report = JSON.parse(fs.readFileSync(REPORT, "utf8")) as {
    summary: { shotDir: string; architectureFamiliesSampled: number };
    results: Array<{ architecture?: string; status?: string; viewport?: string }>;
  };

  const shotDir = report.summary.shotDir;
  const files = fs.existsSync(shotDir) ? fs.readdirSync(shotDir) : [];
  const architectures = new Set<string>();
  for (const f of files) {
    const arch = f.split("__")[0];
    if (arch) architectures.add(arch);
  }

  const verified: ProductPageArchitecture[] = [];
  for (const arch of architectures) {
    const hasMobile = files.some((f) => f.startsWith(`${arch}__`) && f.includes("mobile-390"));
    const hasDesktop = files.some((f) => f.startsWith(`${arch}__`) && f.includes("desktop-1920"));
    if (hasMobile && hasDesktop) {
      verified.push(arch as ProductPageArchitecture);
    }
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    shotDir,
    engineeringVerifiedArchitectures: verified.sort(),
    note: "Engineering visual verification by architecture family sample — not founder sign-off per route.",
  };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(payload, null, 2));
  console.log(JSON.stringify(payload, null, 2));
}

main();