/**
 * Ordered local certification bundle (isolated dev). Writes storage/qa/product-route-certification/cert-run.json
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "storage/qa/product-route-certification");
fs.mkdirSync(OUT, { recursive: true });

const steps: { name: string; cmd: string }[] = [
  { name: "generate-product-route-coverage", cmd: "npm run generate:product-route-coverage" },
  { name: "tsc", cmd: "npx tsc --noEmit" },
  { name: "product-design-guardrails", cmd: "npm run verify:product-design-guardrails" },
  { name: "runtime-contract", cmd: "npm run verify:runtime-contract" },
  { name: "product-today-sales-regression", cmd: "npm run verify:product-today-sales-regression" },
  { name: "product-visual-regression-pixel", cmd: "npm run verify:product-visual-regression-pixel" },
  {
    name: "commercial-workflow-e2e",
    cmd: "npm run verify:commercial-workflow-e2e",
  },
  {
    name: "staff-sales-financial-privacy",
    cmd: "npm run verify:staff-sales-financial-privacy",
  },
  { name: "portal-auth-boundaries", cmd: "npm run verify:portal-auth-boundaries" },
  { name: "staff-time-authorization", cmd: "npm run verify:staff-time-authorization" },
  { name: "product-applicable-routes", cmd: "npm run verify:product-applicable-routes" },
];

const results: Array<{ name: string; ok: boolean; error?: string }> = [];

for (const step of steps) {
  process.stdout.write(`\n▶ ${step.name}\n`);
  try {
    execSync(step.cmd, {
      cwd: ROOT,
      stdio: "inherit",
      env: {
        ...process.env,
        KXD_SALES_DEV_ISOLATED: process.env.KXD_SALES_DEV_ISOLATED ?? "1",
      },
    });
    results.push({ name: step.name, ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    results.push({ name: step.name, ok: false, error: msg });
  }
}

const payload = {
  completedAt: new Date().toISOString(),
  commit: execSync("git rev-parse --short HEAD", { encoding: "utf8" }).trim(),
  results,
  pass: results.every((r) => r.ok),
};

fs.writeFileSync(path.join(OUT, "cert-run.json"), JSON.stringify(payload, null, 2));
console.log("\n", JSON.stringify(payload, null, 2));

if (!payload.pass) process.exit(1);