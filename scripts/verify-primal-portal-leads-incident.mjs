/**
 * Read-only checks for Primal portal Lead Command visibility incident (no DB).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();

function read(rel) {
  return readFileSync(path.join(root, rel), "utf8");
}

const resolve = read("lib/ces/profile/resolve.ts");
assert.match(resolve, /ensurePrimalLeadCommand/);
assert.match(resolve, /ensurePrimalLeadCommand/);

const isolation = read("lib/managed-client-leads/isolation.ts");
assert.match(isolation, /clientKey/);

const css = read("design-system/ces/styles/kxd-primal-portal.css");
assert.match(css, /kxd-lead-row/);
assert.match(css, /kxd-ces-empty/);
assert.match(css, /kxd-ces-loading-shimmer/);

const registry = read("lib/ces/modules/notifications/registry.ts");
assert.match(registry, /managed-client\.inquiry/);

console.log("Primal portal leads incident — static contract checks passed.");
console.log("Production: confirm active client slug, /portal/leads without ?view=registrations, and deployment SHA includes lead entitlement fix.");