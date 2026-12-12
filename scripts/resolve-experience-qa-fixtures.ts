/**
 * Read-only QA fixture discovery for experience certification (local SQLite).
 * Uses authenticated HTTP + DOM probes (no DB writes).
 *
 * npx tsx scripts/resolve-experience-qa-fixtures.ts
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE = (process.env.QA_BASE_URL?.trim() || "http://localhost:3014").replace(/\/$/, "");
const clientId = process.env.KXD_BATCH1_QA_CLIENT_ID?.trim() || "1";

function loadCreds(): { email: string; password: string } {
  const candidates = [
    path.join(process.cwd(), ".payload/local-founder-admin.credentials.json"),
    path.join(process.cwd(), "../../.payload/local-founder-admin.credentials.json"),
  ];
  for (const p of candidates) {
    if (!fs.existsSync(p)) continue;
    const raw = JSON.parse(fs.readFileSync(p, "utf8")) as { email?: string; password?: string };
    if (raw.email && raw.password) return { email: raw.email, password: raw.password };
  }
  throw new Error("Missing local founder credentials");
}

async function login(email: string, password: string) {
  const res = await fetch(`${BASE}/api/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(`Login failed: ${res.status}`);
  const token = res.headers.get("set-cookie")?.match(/payload-token=([^;]+)/)?.[1];
  if (!token) throw new Error("No payload-token");
  return token;
}

async function main() {
  const { email, password } = loadCreds();
  const token = await login(email, password);
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.context().addCookies([
    {
      name: "payload-token",
      value: token,
      domain: new URL(BASE).hostname,
      path: "/",
      httpOnly: true,
      secure: false,
      sameSite: "Lax",
    },
  ]);

  const candidates = [
    process.env.KXD_STRATEGIC_QA_CONTRACT_ID?.trim(),
    "9",
    "8",
    "7",
    "6",
    "5",
    "4",
    "3",
    "2",
    "1",
  ].filter(Boolean) as string[];

  let strategic: { clientId: number; contractId: number } | null = null;

  for (const contractId of [...new Set(candidates)]) {
    const url = `${BASE}/admin/operations/client-command/${clientId}/commercial/strategic-agreement/${contractId}`;
    const res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120_000 });
    if (res?.status() !== 200) continue;
    await page.waitForTimeout(400);
    const breadcrumbs = await page.locator(".kxd-os-breadcrumbs").count();
    if (breadcrumbs > 0) {
      strategic = { clientId: Number(clientId), contractId: Number(contractId) };
      break;
    }
  }

  await browser.close();

  const out = {
    resolvedAt: new Date().toISOString(),
    clientId: Number(clientId),
    strategicAgreement: strategic,
  };

  const payloadDir = path.join(process.cwd(), ".payload");
  fs.mkdirSync(payloadDir, { recursive: true });
  const outPath = path.join(payloadDir, "experience-qa-fixtures.json");
  fs.writeFileSync(outPath, `${JSON.stringify(out, null, 2)}\n`);

  console.log(JSON.stringify(out, null, 2));
  if (!strategic) {
    console.error("No strategic agreement review fixture found for client", clientId);
    process.exit(1);
  }
}

void main();