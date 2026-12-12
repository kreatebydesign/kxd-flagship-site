/**
 * Ordered local certification bundle (isolated dev). Writes storage/qa/product-route-certification/cert-run.json
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { acquireProductCertRunLock } from "./lib/product-cert-run-lock.ts";
import { mergeCertEnvIntoProcess } from "./lib/load-gitignored-cert-env.ts";

const ROOT = process.cwd();
mergeCertEnvIntoProcess(ROOT);
const OUT = path.join(ROOT, "storage/qa/product-route-certification");
fs.mkdirSync(OUT, { recursive: true });

const commitSha = execSync("git rev-parse --short HEAD", { encoding: "utf8" }).trim();
const { release, setStage, markStageComplete } = acquireProductCertRunLock(commitSha);
process.on("exit", release);
process.on("SIGINT", () => {
  release();
  process.exit(130);
});
process.on("SIGTERM", () => {
  release();
  process.exit(143);
});

const allSteps: { name: string; cmd: string }[] = [
  { name: "ensure-product-certification-fixtures", cmd: "npm run ensure:product-certification-fixtures" },
  { name: "generate-product-route-coverage", cmd: "npm run generate:product-route-coverage" },
  { name: "production-build", cmd: "npm run build" },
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
  {
    name: "generate-product-architecture-visual-cert",
    cmd: "npm run generate:product-architecture-visual-cert",
  },
  {
    name: "generate-product-engineering-route-cert",
    cmd: "npm run generate:product-engineering-route-cert",
  },
  { name: "generate-product-route-coverage-final", cmd: "npm run generate:product-route-coverage" },
  { name: "postgres-product-cert", cmd: "npm run verify:postgres-product-cert" },
];

let steps = allSteps;
if (process.env.KXD_PRODUCT_CERT_SKIP_FIXTURES === "1") {
  steps = steps.filter((s) => s.name !== "ensure-product-certification-fixtures");
}
if (process.env.KXD_PRODUCT_CERT_SKIP_BUILD === "1") {
  steps = steps.filter((s) => s.name !== "production-build");
}
if (process.env.KXD_PRODUCT_CERT_SKIP_TSC === "1") {
  steps = steps.filter((s) => s.name !== "tsc");
}

const results: Array<{
  name: string;
  ok: boolean;
  error?: string;
  externalBlocker?: boolean;
}> = [];

const runStartedAt = Date.now();

for (const step of steps) {
  setStage(step.name);
  process.stdout.write(`\n▶ ${step.name}\n`);
  try {
    execSync(step.cmd, {
      cwd: ROOT,
      stdio: "inherit",
      env: {
        ...process.env,
        KXD_PREVIEW_PRODUCT_CERT: process.env.KXD_PREVIEW_PRODUCT_CERT ?? "",
        QA_BASE_URL: process.env.QA_BASE_URL ?? "",
        VERCEL_SHARE_URL: process.env.VERCEL_SHARE_URL ?? "",
        KXD_PREVIEW_QA_CREDENTIALS_PATH: process.env.KXD_PREVIEW_QA_CREDENTIALS_PATH ?? "",
        KXD_SALES_DEV_ISOLATED: process.env.KXD_SALES_DEV_ISOLATED ?? "1",
        KXD_SERVER_ONLY_SHIM: process.env.KXD_SERVER_ONLY_SHIM ?? "1",
        PAYLOAD_SQLITE_PATH:
          process.env.PAYLOAD_SQLITE_PATH ??
          "file:./storage/qa/sales-intelligence-cert.sqlite",
        DATABASE_URI: "",
        DATABASE_URL: "",
        KXD_SALES_STAGING_POSTGRES_CERTIFY:
          process.env.KXD_SALES_STAGING_POSTGRES_CERTIFY ?? "",
        KXD_SALES_STAGING_DATABASE_URL: process.env.KXD_SALES_STAGING_DATABASE_URL ?? "",
      },
    });
    results.push({ name: step.name, ok: true });
    markStageComplete(step.name);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const status =
      e && typeof e === "object" && "status" in e ? Number((e as { status: number }).status) : 1;
    if (step.name === "postgres-product-cert" && status === 2) {
      results.push({
        name: step.name,
        ok: false,
        error: "Staging Postgres not configured (production compatibility blocker)",
        externalBlocker: true,
      });
      continue;
    }
    results.push({ name: step.name, ok: false, error: msg });
    markStageComplete(step.name);
  }
}

const payload = {
  completedAt: new Date().toISOString(),
  commit: commitSha,
  durationMs: Date.now() - runStartedAt,
  results,
  pass: results.every((r) => r.ok),
  externalBlockers: results.filter(
    (r) => "externalBlocker" in r && (r as { externalBlocker?: boolean }).externalBlocker,
  ),
};

fs.writeFileSync(path.join(OUT, "cert-run.json"), JSON.stringify(payload, null, 2));
console.log("\n", JSON.stringify(payload, null, 2));

const hardFail = results.some(
  (r) => !r.ok && !("externalBlocker" in r && (r as { externalBlocker?: boolean }).externalBlocker),
);
if (hardFail) process.exit(1);