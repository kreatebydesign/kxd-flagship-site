/**
 * Multi-entity strategic signing visual QA (QA contract 3).
 * Dev server on :3000 required.
 *   KXD_SERVER_ONLY_SHIM=1 npx tsx --import ./scripts/shims/register-server-only.mjs scripts/capture-primal-multi-signing-qa.ts
 */
import { mkdirSync, readFileSync, existsSync, copyFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";
import { getPayload } from "payload";
import config from "@payload-config";
import {
  freezeStrategicAgreementVersion,
  issueStrategicSigningLink,
  signStrategicAgreementAsClient,
  countersignStrategicAgreementAsKxd,
} from "../lib/strategic-master-agreement/signing/workflow";
import { seedPrimalMultiSigningFixture } from "./seed-primal-multi-signing-fixture";
import { parseStrategicMasterAgreementPackage } from "../lib/strategic-master-agreement/parse-package";

const BASE = process.env.KXD_QA_BASE_URL ?? "http://localhost:3000";
const OUT = join(process.cwd(), "storage/qa-screenshots/primal-multi-signing");

async function contractContext() {
  await seedPrimalMultiSigningFixture();
  const payload = await getPayload({ config });
  const clients = await payload.find({
    collection: "clients" as never,
    where: { slug: { equals: "qa-primal-multi-signing-client" } },
    limit: 1,
    overrideAccess: true,
  });
  const clientId = (clients.docs[0] as { id: number }).id;
  const contracts = await payload.find({
    collection: "contracts" as never,
    where: { client: { equals: clientId } },
    limit: 5,
    overrideAccess: true,
  });
  const doc = (contracts.docs as Array<{ id: number; legalProvisions?: unknown }>).find(
    (row) =>
      parseStrategicMasterAgreementPackage(row.legalProvisions)?.seedKey ===
      "qa-primal-multi-signing-fixture-v1",
  )!;
  return { contractId: doc.id, clientId };
}

async function snap(page: import("playwright").Page, name: string) {
  await page.screenshot({ path: join(OUT, `${name}-desktop.png`), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: join(OUT, `${name}-mobile.png`), fullPage: true });
  await page.setViewportSize({ width: 1280, height: 900 });
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const { contractId, clientId } = await contractContext();
  await freezeStrategicAgreementVersion({ contractId, actorEmail: "qa-capture@local" });
  const link = await issueStrategicSigningLink({
    contractId,
    recipientName: "JB Layman (QA)",
    recipientEmail: "jb.layman.qa@example.com",
    actorEmail: "qa-capture@local",
    baseUrl: BASE,
  });

  const credPath = join(process.cwd(), ".payload/local-founder-admin.credentials.json");
  if (!existsSync(credPath)) throw new Error("Missing founder admin credentials");
  const cred = JSON.parse(readFileSync(credPath, "utf8")) as { email: string; password: string };

  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  await page.goto(link.signingUrl, { waitUntil: "domcontentloaded", timeout: 180_000 });
  await page.waitForTimeout(2000);
  await snap(page, "01-client-preview");

  await signStrategicAgreementAsClient(link.rawToken, {
    name: "JB Layman (QA)",
    title: "CEO",
    organization: "Primal Racing Group LLC",
    email: "jb.layman.qa@example.com",
    typedAcknowledgment: "JB Layman (QA)",
    authorityConfirmed: true,
    reviewedConfirmed: true,
    electronicRecordsConsent: true,
    clientPartyKey: "primal-racing-group-llc",
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1500);
  await snap(page, "02-first-entity-signed");

  await signStrategicAgreementAsClient(link.rawToken, {
    name: "JB Layman (QA)",
    title: "CEO",
    organization: "Primal Motorsports Inc.",
    email: "jb.layman.qa@example.com",
    typedAcknowledgment: "JB Layman (QA)",
    authorityConfirmed: true,
    reviewedConfirmed: true,
    electronicRecordsConsent: true,
    clientPartyKey: "primal-motorsports-inc",
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1500);
  await snap(page, "03-awaiting-founder-countersign");

  const loginRes = await context.request.post(`${BASE}/api/users/login`, {
    data: { email: cred.email, password: cred.password },
    timeout: 120_000,
  });
  if (!loginRes.ok()) {
    throw new Error(`Admin login failed (${loginRes.status()}). Is dev server running at ${BASE}?`);
  }

  const founderUrl = `${BASE}/admin/operations/client-command/${clientId}/commercial/strategic-agreement/${contractId}`;
  await page.goto(founderUrl, { waitUntil: "domcontentloaded", timeout: 180_000 });
  await page.waitForTimeout(2000);
  await snap(page, "04-founder-awaiting-countersign");

  await countersignStrategicAgreementAsKxd({
    contractId,
    legalName: "Matthew Lunger",
    title: "Founder",
    entityName: "Kreate by Design, LLC",
    email: "matt@kreatebydesign.com",
    typedAcknowledgment: "Matthew Lunger",
    authorityConfirmed: true,
    electronicRecordsConsent: true,
    actorEmail: "qa-capture@local",
  });

  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1500);
  await snap(page, "05-fully-executed");

  const refreshed = await getPayload({ config });
  const contractRow = (await refreshed.findByID({
    collection: "contracts" as never,
    id: contractId,
    depth: 0,
    overrideAccess: true,
  })) as { lifecyclePackage?: { strategicExecution?: { executedDocumentRef?: { contentSha256?: string } } } };
  const hash = contractRow.lifecyclePackage?.strategicExecution?.executedDocumentRef?.contentSha256;
  if (hash) {
    const pdfPath = join(
      process.cwd(),
      "storage/executed-agreements/strategic",
      `contract-${contractId}-${hash.slice(0, 16)}.pdf`,
    );
    if (existsSync(pdfPath)) {
      copyFileSync(pdfPath, join(OUT, "06-executed-test-agreement.pdf"));
    }
  }

  await browser.close();
  console.log(`Screenshots: ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});