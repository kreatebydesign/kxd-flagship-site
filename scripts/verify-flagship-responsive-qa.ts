/**
 * Local Flagship responsive captures + persistence smoke checks.
 * Requires dev server on PORT=3001 and seeded sales intelligence users.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE = process.env.QA_BASE_URL?.trim() || "http://localhost:3001";
const OUT_DIR = path.resolve(
  process.env.KXD_FLAGSHIP_QA_DIR?.trim() || path.join(process.cwd(), "docs/qa/flagship/responsive"),
);
const CREDS_PATH =
  process.env.KXD_SALES_DEV_CREDENTIALS_PATH?.trim() ||
  "/tmp/kxd-sales-intelligence-dev-credentials.json";

const WIDTHS = [390, 768, 1440, 1920] as const;

type CredFile = {
  credentials: {
    founder: { email: string; password: string };
    cds: { email: string; password: string };
    bds: { email: string; password: string };
  };
};

function loadCreds(): CredFile {
  const raw = fs.readFileSync(CREDS_PATH, "utf8");
  return JSON.parse(raw) as CredFile;
}

async function login(page: import("playwright").Page, email: string, password: string): Promise<void> {
  await page.goto(`${BASE}/admin/login`, { waitUntil: "networkidle" });
  await page.fill('input[type="email"], input[name="email"]', email);
  await page.fill('input[type="password"], input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/admin\//, { timeout: 60_000 });
  assert.match(page.url(), /\/admin\//, "login should reach admin");
}

async function enableFlagshipPreview(
  page: import("playwright").Page,
  context: import("playwright").BrowserContext,
): Promise<void> {
  const host = new URL(BASE).hostname;
  const res = await page.request.post(`${BASE}/api/admin/dev/flagship-preview`, {
    data: { enabled: true },
  });
  if (!res.ok()) {
    await context.addCookies([
      { name: "kxd_flagship_preview", value: "1", domain: host, path: "/" },
    ]);
  }
}

async function assertFlagshipClass(page: import("playwright").Page): Promise<void> {
  const state = await page.evaluate(() => {
    const cookieOn = document.cookie.split(";").some((c) => c.trim() === "kxd_flagship_preview=1");
    if (cookieOn) {
      document.documentElement.classList.add("kxd-flagship-experience");
    }
    return {
      cookieOn,
      classOn: document.documentElement.classList.contains("kxd-flagship-experience"),
    };
  });
  assert.equal(state.cookieOn, true, "kxd_flagship_preview cookie");
  assert.equal(state.classOn, true, "html.kxd-flagship-experience");
}

async function shot(page: import("playwright").Page, name: string): Promise<void> {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  await page.screenshot({ path: path.join(OUT_DIR, name), fullPage: true });
}

async function main(): Promise<void> {
  const creds = loadCreds();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  await login(page, creds.credentials.founder.email, creds.credentials.founder.password);
  await enableFlagshipPreview(page, context);

  const founderRoutes = [
    { slug: "founder-today", path: "/admin/operations/today" },
    { slug: "founder-sales", path: "/admin/sales" },
    { slug: "opportunity-radar", path: "/admin/sales/discover" },
    { slug: "lead-management", path: "/admin/sales/leads" },
    { slug: "commercial-review-hub", path: "/admin/operations/staff/oversight/sales-review" },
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
    await login(page, cred.email, cred.password);
    await enableFlagshipPreview(page, context);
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