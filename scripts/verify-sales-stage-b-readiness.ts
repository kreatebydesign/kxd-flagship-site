/**
 * Stage B readiness checks (static + policy wiring).
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { ACTIVE_INBOUND_SALES_STAFF_ROLES } from "../lib/sales/active-sales-operators";
import { getActiveSalesClubScoringPolicy } from "../lib/sales-club/scoring-policy";
import { DECEMBER_2026_INCENTIVE_DRAFT } from "../lib/sales-incentives/drafts/december-2026-promo";

const root = path.resolve(import.meta.dirname, "..");

function read(rel: string): string {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

console.log("\nSales Stage B readiness verifier\n");

assert.ok(ACTIVE_INBOUND_SALES_STAFF_ROLES.includes("business_development_coordinator"));
assert.ok(ACTIVE_INBOUND_SALES_STAFF_ROLES.includes("client_development_specialist"));

const policy = getActiveSalesClubScoringPolicy();
assert.equal(policy.points.qualifiedMeetingAttended, 25);
assert.equal(policy.points.signedClient, 100);

assert.equal(DECEMBER_2026_INCENTIVE_DRAFT.status, "pending_founder_approval");
assert.equal(DECEMBER_2026_INCENTIVE_DRAFT.commission?.promotionalRateBps, 1800);

assert.match(read("payload/collections/Users.ts"), /business_development_coordinator/);
assert.match(read("app/admin/operations/staff/sales/club/page.tsx"), /StaffSalesClub/);
assert.match(read("design-system/os/styles/staff-sales-mobile.css"), /safe-area-inset/);

console.log("Stage B policy wiring OK.\n");