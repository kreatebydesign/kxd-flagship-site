/**
 * Verifies isolated dev serves Flagship canvas without manual preview cookies.
 */
import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE = process.env.QA_BASE_URL?.trim() || "http://localhost:3001";
const CREDS_PATH =
  process.env.KXD_SALES_DEV_CREDENTIALS_PATH?.trim() ||
  "/tmp/kxd-sales-intelligence-dev-credentials.json";

type CredFile = {
  credentials: { founder: { email: string; password: string } };
};

async function main(): Promise<void> {
  const fs = await import("node:fs");
  const raw = fs.readFileSync(CREDS_PATH, "utf8");
  const creds = JSON.parse(raw) as CredFile;

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(90_000);

  await page.goto(`${BASE}/admin/login`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await page.locator('input[name="email"], input[type="email"]').first().fill(creds.credentials.founder.email);
  await page.locator('input[name="password"], input[type="password"]').first().fill(creds.credentials.founder.password);
  await page.locator('button[type="submit"]').first().click({ force: true });
  await page.waitForURL((url) => !url.pathname.includes("/admin/login"), { timeout: 90_000 });

  const cookies = await context.cookies();
  assert.equal(
    cookies.some((c) => c.name === "kxd_flagship_preview"),
    false,
    "fresh session must not require preview cookie",
  );

  for (const path of [
    "/admin/operations/today",
    "/admin/sales",
    "/admin/sales/discover",
    "/admin/operations/staff/oversight/workspace-review",
  ]) {
    const res = await page.goto(`${BASE}${path}`, { waitUntil: "domcontentloaded" });
    const finalUrl = page.url();
    const probe = await page.evaluate(() => {
      const html = document.documentElement;
      const bg = getComputedStyle(html).getPropertyValue("--kxd-os-bg-canvas").trim();
      const flagship = html.classList.contains("kxd-flagship-experience");
      const isolatedMeta =
        document.querySelector('meta[name="kxd-isolated-dev"]')?.getAttribute("content") ?? null;
      return { flagship, bg, isolatedMeta, className: html.className };
    });
    assert.equal(
      probe.flagship,
      true,
      `${path} should have kxd-flagship-experience without cookie (url=${finalUrl}, status=${res?.status()}, class="${probe.className}", isolatedMeta=${probe.isolatedMeta})`,
    );
    assert.notEqual(probe.bg, "#f5f1e8", `${path} should not use classic cream canvas`);
    assert.notEqual(probe.bg, "", `${path} should define canvas token`);
  }

  await browser.close();
  console.log("PASS flagship runtime default (no preview cookie)");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});