/**
 * Production Postgres compatibility gate (staging only — never production main).
 */
import { execSync } from "node:child_process";
import { mergeCertEnvIntoProcess } from "./lib/load-gitignored-cert-env.ts";

function main(): void {
  mergeCertEnvIntoProcess();
  const certify = process.env.KXD_SALES_STAGING_POSTGRES_CERTIFY === "1";
  const stagingUrl =
    process.env.KXD_SALES_STAGING_DATABASE_URL?.trim() ||
    process.env.DATABASE_URI?.trim() ||
    "";

  if (!certify) {
    console.log("BLOCKER: Postgres production compatibility not certified in this environment.");
    console.log("Set KXD_SALES_STAGING_POSTGRES_CERTIFY=1 and KXD_SALES_STAGING_DATABASE_URL to a dedicated staging Neon branch.");
    process.exit(2);
  }

  if (!stagingUrl) {
    console.error("FAIL: KXD_SALES_STAGING_POSTGRES_CERTIFY=1 but no KXD_SALES_STAGING_DATABASE_URL");
    process.exit(1);
  }

  if (/br-[a-z0-9-]+-main/i.test(stagingUrl)) {
    console.error("FAIL: refusing production main branch URL for fixture certification.");
    process.exit(1);
  }

  const env = {
    ...process.env,
    DATABASE_URI: stagingUrl,
    DATABASE_URL: stagingUrl,
    PAYLOAD_SQLITE_PATH: "",
    KXD_SALES_DEV_ISOLATED: "0",
    KXD_SERVER_ONLY_SHIM: process.env.KXD_SERVER_ONLY_SHIM ?? "1",
    NODE_OPTIONS: process.env.NODE_OPTIONS?.includes("--import")
      ? process.env.NODE_OPTIONS
      : "--import ./scripts/shims/register-server-only.mjs",
  };

  console.log("Postgres staging target: remote-postgres (staging URL provided)");

  const migrateCmd =
    stagingUrl.includes("localhost") || stagingUrl.includes("127.0.0.1")
      ? "npm run migrate:local"
      : "npm run migrate:production";

  const steps = [
    migrateCmd,
    "npm run verify:commercial-workflow-e2e",
    "npm run verify:staff-sales-financial-privacy",
    "npm run verify:staff-time-authorization",
    "npm run verify:portal-auth-boundaries",
  ];

  const migrateEnv =
    migrateCmd.includes("production")
      ? { ...env, KXD_CONFIRM_PRODUCTION_MIGRATE: "1" }
      : env;

  for (const cmd of steps) {
    console.log(`\n▶ ${cmd}\n`);
    const isMigrate = cmd.startsWith("npm run migrate");
    const autoConfirmDevPush =
      isMigrate && !migrateCmd.includes("local");
    execSync(cmd, {
      env: isMigrate ? migrateEnv : env,
      // Payload prompts when a dev push migration (batch -1) exists on staging; cert must not hang.
      stdio: autoConfirmDevPush ? ["pipe", "inherit", "inherit"] : "inherit",
      input: autoConfirmDevPush ? "y\n" : undefined,
    });
  }

  console.log("\nPASS Postgres staging certification chain completed.");
}

main();