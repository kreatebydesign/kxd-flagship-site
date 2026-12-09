/**
 * Playwright captures for black-and-gold strategic agreement client + signature UI.
 * Requires dev server on port 3000:
 *   npm run dev
 *   npx tsx scripts/capture-strategic-agreement-signing-qa.ts
 */

import { mkdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";
import { getPayload } from "payload";
import config from "@payload-config";
import {
  freezeStrategicAgreementVersion,
  issueStrategicSigningLink,
} from "../lib/strategic-master-agreement/signing/workflow";
import { parseStrategicMasterAgreementPackage } from "../lib/strategic-master-agreement/parse-package";
import { buildPrimalStrategicAgreementV4Package } from "../lib/strategic-master-agreement/primal-v4-draft";
import { composeStrategicMasterPreamble } from "../lib/strategic-master-agreement/compose-body";
import { resolveStrategicMasterAgreementClientFacingBody } from "../lib/strategic-master-agreement/resolve-client-facing";

const BASE = process.env.KXD_QA_BASE_URL ?? "http://localhost:3000";
const OUT = join(process.cwd(), "storage/qa-screenshots/strategic-agreement-signing");

async function adminLogin(page: import("playwright").Page) {
  const credPath = join(process.cwd(), ".payload/local-founder-admin.credentials.json");
  if (!existsSync(credPath)) {
    throw new Error("Missing .payload/local-founder-admin.credentials.json — run ensure:local-founder-admin");
  }
  const cred = JSON.parse(readFileSync(credPath, "utf8")) as { email: string; password: string };
  await page.goto(`${BASE}/admin/login`, { waitUntil: "networkidle", timeout: 120_000 });
  await page.fill('input[name="email"], input[type="email"]', cred.email);
  await page.fill('input[name="password"], input[type="password"]', cred.password);
  await page.click('button[type="submit"]');
  await page.waitForURL((url) => !url.pathname.includes("/admin/login"), { timeout: 60_000 });
}

async function qaContractId(): Promise<number> {
  const payload = await getPayload({ config });
  const clients = await payload.find({
    collection: "clients" as never,
    where: { slug: { equals: "qa-strategic-signing-client" } },
    limit: 1,
    overrideAccess: true,
  });
  const clientId = (clients.docs[0] as { id?: number } | undefined)?.id;
  if (!clientId) throw new Error("QA client missing — run seed:strategic-agreement-signing-fixture");
  const contracts = await payload.find({
    collection: "contracts" as never,
    where: { client: { equals: clientId } },
    limit: 10,
    overrideAccess: true,
  });
  const doc = (contracts.docs as Array<{ id: number; legalProvisions?: unknown }>).find(
    (d) =>
      parseStrategicMasterAgreementPackage(d.legalProvisions)?.seedKey ===
      "qa-strategic-signing-fixture-v1",
  );
  if (!doc) throw new Error("QA contract missing");
  return doc.id;
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const { execSync } = await import("node:child_process");
  execSync(
    "npm run seed:strategic-agreement-signing-fixture",
    { stdio: "inherit", cwd: process.cwd(), env: { ...process.env, KXD_SERVER_ONLY_SHIM: "1" } },
  );
  const contractId = await qaContractId();
  await freezeStrategicAgreementVersion({ contractId, actorEmail: "qa-capture@local" });
  const link = await issueStrategicSigningLink({
    contractId,
    recipientName: "Jordan Test Signer",
    recipientEmail: "jordan.signer@qa.invalid",
    baseUrl: BASE,
  });

  const primalPkg = buildPrimalStrategicAgreementV4Package();
  const primalBody = resolveStrategicMasterAgreementClientFacingBody({
    body: composeStrategicMasterPreamble(primalPkg),
    legalProvisions: { strategicMasterAgreement: primalPkg },
  });

  const browser = await chromium.launch();
  const desktop = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
  });

  const clientId = 1;
  const primalContractId = 1;
  await adminLogin(desktop);
  await desktop.goto(
    `${BASE}/admin/operations/client-command/${clientId}/commercial/strategic-agreement/${primalContractId}/preview`,
    { waitUntil: "networkidle", timeout: 120_000 },
  );
  await desktop.screenshot({
    path: join(OUT, "primal-v4-client-preview-desktop.png"),
    fullPage: true,
  });

  await adminLogin(mobile);
  await mobile.goto(
    `${BASE}/admin/operations/client-command/${clientId}/commercial/strategic-agreement/${primalContractId}/preview`,
    { waitUntil: "networkidle", timeout: 120_000 },
  );
  await mobile.screenshot({
    path: join(OUT, "primal-v4-client-preview-mobile.png"),
    fullPage: true,
  });

  await desktop.goto(link.signingUrl, { waitUntil: "networkidle", timeout: 120_000 });
  await desktop.screenshot({
    path: join(OUT, "qa-signing-page-desktop.png"),
    fullPage: true,
  });
  await mobile.goto(link.signingUrl, { waitUntil: "networkidle", timeout: 120_000 });
  await mobile.screenshot({
    path: join(OUT, "qa-signing-page-mobile.png"),
    fullPage: true,
  });

  console.log("Captured:", OUT);
  console.log("Primal body bytes (sanity):", primalBody.length);
  console.log("QA signing URL (ephemeral):", link.signingUrl);
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});