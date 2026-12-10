/**
 * Ensures sales incentive bundles remain draft-only in code (no silent activation).
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { DECEMBER_2026_INCENTIVE_DRAFT } from "../lib/sales-incentives/drafts/december-2026-promo";

const root = path.resolve(import.meta.dirname, "..");

console.log("\nSales incentive integrity verifier\n");

assert.equal(DECEMBER_2026_INCENTIVE_DRAFT.status, "pending_founder_approval");
assert.equal(DECEMBER_2026_INCENTIVE_DRAFT.commission?.status, "pending_founder_approval");

for (const reward of DECEMBER_2026_INCENTIVE_DRAFT.meetingRewards ?? []) {
  assert.equal(reward.status, "pending_founder_approval");
}

const incentiveTypes = fs.readFileSync(
  path.join(root, "lib/sales-incentives/types.ts"),
  "utf8",
);
assert.match(incentiveTypes, /pending_founder_approval/);
assert.doesNotMatch(
  fs.readFileSync(path.join(root, "lib/sales-incentives/drafts/december-2026-promo.ts"), "utf8"),
  /status:\s*["']active["']/,
);

const payloadConfig = fs.readFileSync(path.join(root, "payload.config.ts"), "utf8");
assert.doesNotMatch(payloadConfig, /sales-incentive-policies/);

console.log("Incentive draft integrity OK.\n");