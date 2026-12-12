/**
 * Validates gitignored preview staging cert env (no secret output).
 *   npx tsx scripts/validate-staging-cert-env.ts
 */
import { loadGitignoredCertEnv } from "./lib/load-gitignored-cert-env.ts";

const PREVIEW_ENDPOINT = "ep-frosty-bonus";
const PRODUCTION_MAIN_ENDPOINT = "ep-twilight-math";

function main(): void {
  const vars = loadGitignoredCertEnv();
  const url =
    vars.KXD_SALES_STAGING_DATABASE_URL?.trim() ||
    vars.DATABASE_URI?.trim() ||
    vars.DATABASE_URL?.trim() ||
    "";

  if (!url) {
    console.error(
      "BLOCKER: Missing .credentials/kxd-sales-staging-cert.env (see docs/KXD-SALES-STAGING-CERT-ENV.example).",
    );
    process.exit(1);
  }
  if (url.includes(PRODUCTION_MAIN_ENDPOINT)) {
    console.error("FAIL: Staging cert env must not target production main Neon endpoint.");
    process.exit(1);
  }
  if (!url.includes(PREVIEW_ENDPOINT)) {
    console.error(
      "FAIL: Staging cert env must target preview-kxd-os (authorized endpoint ep-frosty-bonus).",
    );
    process.exit(1);
  }
  console.log("PASS: Staging cert env present and scoped to preview-kxd-os.");
}

main();