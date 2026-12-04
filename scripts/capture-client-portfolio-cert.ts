/**
 * Client portfolio populated state capture (isolated dev, founder session).
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { loadIsolatedDevCreds, loginIsolatedAdmin } from "./lib/playwright-isolated-login.ts";

const BASE = (process.env.QA_BASE_URL?.trim() || "http://localhost:3001").replace(/\/$/, "");
const OUT = path.join(process.cwd(), "storage/qa/product-client-portfolio-cert");

async function main(): Promise<void> {
  fs.mkdirSync(OUT, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const dir = path.join(OUT, stamp);
  fs.mkdirSync(dir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const creds = loadIsolatedDevCreds();
  await loginIsolatedAdmin(BASE, context.request, context, creds.credentials.founder);
  const page = await context.newPage();

  for (const vp of [
    { label: "laptop-1440", width: 1440, height: 900 },
    { label: "mobile-390", width: 390, height: 844 },
  ]) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto(`${BASE}/admin/operations/clients`, { waitUntil: "domcontentloaded" });
    await page.screenshot({
      path: path.join(dir, `clients-portfolio-populated__${vp.label}.png`),
      fullPage: true,
    });
    await page.fill("#kxd-portfolio-search", "no-match-cert-filter-xyz");
    await page.screenshot({
      path: path.join(dir, `clients-portfolio-filter-empty__${vp.label}.png`),
      fullPage: true,
    });
    await page.fill("#kxd-portfolio-search", "");
  }

  await browser.close();
  fs.writeFileSync(path.join(OUT, "latest.json"), JSON.stringify({ capturedAt: stamp, dir }, null, 2));
  console.log(`Client portfolio cert captures → ${dir}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});