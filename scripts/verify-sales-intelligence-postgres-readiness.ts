/**
 * Postgres migration readiness for sales intelligence (no production writes by default).
 */
import fs from "node:fs";
import path from "node:path";
import { formatDbTarget, resolveDbTarget } from "./lib/payload-db-target.ts";

const MIGRATIONS = [
  "migrations/20261203_sales_intelligence_s2_s3_radar.ts",
  "migrations/20261205_sales_stage_b_c_closure.ts",
] as const;

function main(): void {
  for (const MIGRATION of MIGRATIONS) {
    const migrationPath = path.join(process.cwd(), MIGRATION);
    const exists = fs.existsSync(migrationPath);
    console.log(exists ? `PASS migration file present (${MIGRATION})` : `FAIL missing ${MIGRATION}`);
    if (!exists) process.exit(1);
  }

  const target = resolveDbTarget();
  console.log(formatDbTarget(target));

  const certify = process.env.KXD_SALES_STAGING_POSTGRES_CERTIFY === "1";
  const stagingUrl = process.env.KXD_SALES_STAGING_DATABASE_URL?.trim() || "";

  if (!certify || !stagingUrl) {
    console.log("\nSKIP live Postgres certification (set KXD_SALES_STAGING_POSTGRES_CERTIFY=1 and KXD_SALES_STAGING_DATABASE_URL).");
    console.log("Recommended: create Neon branch `sales-intelligence-staging` from project `kxd-flagship-db` (do not migrate production main without founder approval).");
    console.log("Then run: DATABASE_URI=<staging-url> npm run migrate:local");
    console.log("Then run operational + privacy scripts against that URL.");
    process.exit(0);
  }

  if (/br-[a-z0-9-]+-main/i.test(stagingUrl) || stagingUrl.includes("br-tiny-morning")) {
    console.error("FAIL refusing URL that appears to target production main branch. Use a dedicated staging Neon branch.");
    process.exit(1);
  }

  console.log("\nStaging URL provided. Apply migrations with migrate:local against that URL, then re-run operational/privacy scripts.");
  console.log("This script does not auto-migrate to avoid unintended production impact.");
}

main();