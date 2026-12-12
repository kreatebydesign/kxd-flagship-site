/**
 * Prints local dev login instructions (no passwords to stdout).
 */
import fs from "node:fs";
import { resolveDbTarget, formatDbTarget } from "./lib/payload-db-target.ts";
import { getLocalDevAuthPublicHint } from "../lib/sales-intelligence/dev/local-dev-auth-public.ts";

const hint = getLocalDevAuthPublicHint();
console.log("\nKXD Sales Intelligence — local development access\n");
console.log(formatDbTarget(resolveDbTarget()));
if (!hint.enabled) {
  console.log("\nKXD_SALES_DEV_ISOLATED is not set. Use worktree .env.local for isolated SQLite.\n");
  process.exit(1);
}
console.log(`\nFounder dev email: ${hint.founderDevEmail}`);
console.log(`Credentials file:  ${hint.credentialsFilePath}`);
if (fs.existsSync(hint.credentialsFilePath)) {
  console.log("Credentials file: present");
} else {
  console.log("Credentials file: MISSING — run: npm run seed:sales-intelligence-dev");
}
console.log(`\nSign in: http://localhost:3001/admin/login`);
console.log(`Review hub (preview Cathy/Tyler): http://localhost:3001${hint.reviewHubPath}`);
console.log(`Founder sales: http://localhost:3001/admin/sales`);
console.log("\nProduction matt@kreatebydesign.com is NOT in this isolated database.\n");