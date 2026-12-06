/**
 * Sales Intelligence S1 — privacy and staff indicator verification (no DB).
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { buildOpportunityIntelligencePromoteSummary } from "../lib/research-leads/opportunity-intelligence";
import { sanitizeStaffVisibleActivitySummary } from "../lib/staff/sales/projection";
import { rejectForbiddenStaffLeadPatchKeys } from "../lib/staff/sales/policy";

const root = path.resolve(import.meta.dirname, "..");

function read(rel: string): string {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

console.log("\nSales Intelligence S1 privacy — verify:sales-intelligence-s1-privacy\n");

const operatorSummary = buildOpportunityIntelligencePromoteSummary(
  {
    grade: "A",
    commercialBand: "2.5-7.5k",
    triggerType: "expansion",
  },
  "operator",
);
assert.ok(operatorSummary?.includes("Commercial potential"));

const staffSummary = buildOpportunityIntelligencePromoteSummary(
  {
    grade: "A",
    commercialBand: "2.5-7.5k",
    triggerType: "expansion",
  },
  "staff",
);
assert.ok(staffSummary?.includes("Trigger:"));
assert.ok(!staffSummary?.includes("Commercial potential"));
assert.ok(!staffSummary?.includes("Grade:"));

const sanitized = sanitizeStaffVisibleActivitySummary(
  "Trigger: Expansion\nCommercial potential: $2,500–$7,500\nUrgency: High",
);
assert.ok(sanitized?.includes("Trigger"));
assert.ok(!sanitized?.includes("Commercial"));

const salesLeads = read("payload/collections/SalesLeads.ts");
assert.match(salesLeads, /estimatedValue[\s\S]*studioOperatorFieldAccess/);
assert.match(salesLeads, /probability[\s\S]*studioOperatorFieldAccess/);

const staffTypes = read("lib/staff/sales/types.ts");
assert.ok(!staffTypes.includes("probability:"));
assert.match(staffTypes, /indicators:/);

const staffData = read("lib/staff/sales/data.ts");
assert.ok(!staffData.includes("probability:"));
assert.match(staffData, /Staff permission denied: close probability/);

const patchProb = rejectForbiddenStaffLeadPatchKeys({ probability: 50 });
assert.ok(patchProb?.includes("probability"));

assert.match(read("lib/staff/types.ts"), /client_development_specialist/);
assert.match(read("lib/staff/types.ts"), /business_development_coordinator/);
assert.match(read("payload/collections/Users.ts"), /client_development_specialist/);
assert.match(read("payload/collections/Users.ts"), /business_development_coordinator/);

console.log("Sales Intelligence S1 privacy verification passed.\n");