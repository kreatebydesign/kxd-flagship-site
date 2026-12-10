/**
 * Mobile workflow certification (static wiring). Device QA remains founder-owned.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

function read(rel: string): string {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

console.log("\nSales mobile workflow verifier (static)\n");

const mobileCss = read("design-system/os/styles/staff-sales-mobile.css");
assert.match(mobileCss, /safe-area-inset/);
assert.match(mobileCss, /min-height:\s*44px|min-height:44px/);

const detail = read("components/admin/operations/staff/StaffSalesDetailScreen.tsx");
assert.match(detail, /href=\{`tel:/);

const flagship = read("components/admin/operations/staff/StaffSalesFlagshipFrame.tsx");
assert.match(flagship, /staff-sales-mobile\.css/);

const salesPages = [
  "app/admin/operations/staff/sales/page.tsx",
  "app/admin/operations/staff/sales/club/page.tsx",
  "app/admin/operations/staff/sales/follow-ups/page.tsx",
];
for (const rel of salesPages) {
  assert.ok(fs.existsSync(path.join(root, rel)), `missing ${rel}`);
}

console.log("Mobile workflow static certification OK.\n");