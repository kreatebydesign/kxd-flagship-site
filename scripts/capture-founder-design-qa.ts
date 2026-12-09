/**
 * Founder design QA screenshots (requires dev on :3000 + local credentials file).
 * npx tsx scripts/capture-founder-design-qa.ts
 */

import { mkdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const BASE = "http://localhost:3000";
const OUT = join(process.cwd(), "storage/qa-screenshots/founder-design-system");

async function login(page: import("playwright").Page) {
  const credPath = join(process.cwd(), ".payload/local-founder-admin.credentials.json");
  if (!existsSync(credPath)) throw new Error("Missing local founder credentials.");
  const cred = JSON.parse(readFileSync(credPath, "utf8")) as { email: string; password: string };
  await page.goto(`${BASE}/admin/login`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.fill('input[name="email"], input[type="email"]', cred.email);
  await page.fill('input[name="password"], input[type="password"]', cred.password);
  await page.click('button[type="submit"]');
  await page.waitForURL((url) => !url.pathname.includes("/admin/login"), { timeout: 60_000 });
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
  });

  await login(desktop);
  await login(mobile);

  await desktop.goto(`${BASE}/admin/sales`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await desktop.screenshot({ path: join(OUT, "sales-pipeline-after.png"), fullPage: true });

  const leadLink = desktop.locator('a:has-text("View details")').first();
  if (await leadLink.count()) {
    await leadLink.click();
    await desktop.waitForLoadState("domcontentloaded");
    await desktop.screenshot({ path: join(OUT, "sales-lead-detail-after.png"), fullPage: true });
  }

  await desktop.goto(
    `${BASE}/admin/operations/client-command/1/commercial/strategic-agreement/1`,
    { waitUntil: "domcontentloaded", timeout: 60_000 },
  );
  await desktop.screenshot({ path: join(OUT, "primal-agreement-founder-after.png"), fullPage: true });

  await desktop.goto(`${BASE}/admin/operations/finance`, { waitUntil: "domcontentloaded", timeout: 60_000 }).catch(() => null);
  await desktop.screenshot({ path: join(OUT, "finance-landing-after.png"), fullPage: true });

  await mobile.goto(
    `${BASE}/admin/operations/client-command/1/commercial/strategic-agreement/1`,
    { waitUntil: "domcontentloaded", timeout: 60_000 },
  );
  await mobile.screenshot({ path: join(OUT, "primal-agreement-mobile-after.png"), fullPage: true });

  console.log("Screenshots:", OUT);
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});