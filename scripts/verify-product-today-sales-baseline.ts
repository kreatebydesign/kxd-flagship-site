/**
 * Ensures approved Today/Sales screenshot baseline exists for regression comparisons.
 */
import fs from "node:fs";
import path from "node:path";

const APPROVED_DIR = path.join(
  process.cwd(),
  "storage/qa/product-foundation-visual/2026-12-04T07-21-06-192Z",
);

const REQUIRED = ["today__laptop-1440.png", "sales__laptop-1440.png"] as const;

function main(): void {
  if (!fs.existsSync(APPROVED_DIR)) {
    console.error(`Missing approved baseline directory: ${APPROVED_DIR}`);
    process.exit(1);
  }
  for (const file of REQUIRED) {
    const p = path.join(APPROVED_DIR, file);
    if (!fs.existsSync(p)) {
      console.error(`Missing approved baseline file: ${p}`);
      process.exit(1);
    }
  }
  console.log("Today/Sales approved screenshot baseline present.");
}

main();