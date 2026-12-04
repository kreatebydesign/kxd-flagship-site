/**
 * Local Flagship responsive captures + persistence smoke checks.
 * Requires dev server on PORT=3001 and seeded sales intelligence users.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { loadIsolatedDevCreds, loginIsolatedAdmin } from "./lib/playwright-isolated-login.ts";

const BASE = process.env.QA_BASE_URL?.trim() || "http://localhost:3001";
const OUT_DIR = path.resolve(
  process.env.KXD_FLAGSHIP_QA_DIR?.trim() || path.join(process.cwd(), "docs/qa/flagship/responsive"),
);

const WIDTHS = [390, 768, 1440, 1920] as const;

async function login(
  page: import("playwright").Page,
  context: import("playwright").BrowserContext,
  email: string,
  password: string,
): Promise<void> {
  await page.goto(`${BASE}/admin/login`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await loginIsolatedAdmin(BASE, context.request, context, { email, password });
}

async function assertFlagshipClass(page: import("playwright").Page): Promise<void> {
  const classOn = await page.evaluate(() =>
    document.documentElement.classList.contains("kxd-flagship-experience"),
  );
  assert.equal(classOn, true, "html.kxd-flagship-experience (default isolated experience)");
}

async function shot(page: import("playwright").Page, name: string): Promise<void> {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  await page.screenshot({ path: path.join(OUT_DIR, name), fullPage: true });
}

async function main(): Promise<void> {
  const creds = loadIsolatedDevCreds();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  await login(page, context, creds.credentials.founder.email, creds.credentials.founder.password);

  const founderRoutes = [
    { slug: "founder-today", path: "/admin/operations/today" },
    { slug: "founder-sales", path: "/admin/sales" },
    { slug: "discover", path: "/admin/sales/discover" },
    { slug: "prospects", path: "/admin/sales/leads" },
    { slug: "workspace-review", path: "/admin/operations/staff/oversight/workspace-review" },
    { slug: "design-cert", path: "/admin/operations/design-system/flagship-review" },
  ] as const;

  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: Math.min(1200, Math.round(width * 1.2)) });
    for (const route of founderRoutes) {
      await page.goto(`${BASE}${route.path}`, { waitUntil: "networkidle" });
      await assertFlagshipClass(page);
      await shot(page, `${route.slug}-${width}.png`);
    }
  }

  await page.goto(`${BASE}/admin/operations/today`);
  await page.goto(`${BASE}/admin/sales`);
  await page.goto(`${BASE}/admin/operations/today`);
  await assertFlagshipClass(page);

  for (const [tag, cred] of [
    ["cathy", creds.credentials.cds],
    ["tyler", creds.credentials.bds],
  ] as const) {
    await context.clearCookies();
    await login(page, context, cred.email, cred.password);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE}/admin/operations/staff/sales`, { waitUntil: "networkidle" });
    await assertFlagshipClass(page);
    await shot(page, `${tag}-staff-sales-1440.png`);
    await page.goto(`${BASE}/admin/operations/staff/sales/meetings`, { waitUntil: "networkidle" });
    await shot(page, `${tag}-staff-meetings-1440.png`);
    await page.goto(`${BASE}/admin/operations/staff/sales/performance`, { waitUntil: "networkidle" });
    await shot(page, `${tag}-staff-performance-1440.png`);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/admin/operations/staff/sales`, { waitUntil: "networkidle" });
    await shot(page, `${tag}-staff-sales-390.png`);
  }

  await browser.close();
  console.log(`Flagship responsive QA complete. Screenshots in ${OUT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});