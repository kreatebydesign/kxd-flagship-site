/**
 * Product design reset — Today + Sales foundation screenshots.
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { loadIsolatedDevCreds, loginIsolatedAdmin } from "./lib/playwright-isolated-login.ts";

const BASE = (process.env.QA_BASE_URL?.trim() || "http://localhost:3001").replace(/\/$/, "");
const OUT_ROOT = path.join(process.cwd(), "storage/qa/product-foundation-visual");

const VIEWPORTS = [
  { label: "laptop-1440", width: 1440, height: 900 },
  { label: "mobile-390", width: 390, height: 844 },
  { label: "tablet-768", width: 768, height: 1024 },
  { label: "desktop-1920", width: 1920, height: 1080 },
] as const;

const PAGES = [
  { slug: "today", path: "/admin/operations/today", wait: ".kxd-product-today", role: "founder" as const },
  { slug: "sales", path: "/admin/sales", wait: ".kxd-product-sales", role: "founder" as const },
  {
    slug: "discover",
    path: "/admin/sales/discover",
    wait: ".kxd-product-sales",
    role: "founder" as const,
  },
  {
    slug: "leads",
    path: "/admin/sales/leads",
    wait: ".kxd-product-sales",
    role: "founder" as const,
  },
  {
    slug: "proposals",
    path: "/admin/sales/proposals",
    wait: ".kxd-product-sales",
    role: "founder" as const,
  },
  {
    slug: "staff-sales",
    path: "/admin/operations/staff/sales",
    wait: ".kxd-product-sales",
    role: "staff-bd" as const,
  },
  {
    slug: "clients",
    path: "/admin/operations/clients",
    wait: ".kxd-product-page",
    role: "founder" as const,
  },
  {
    slug: "work",
    path: "/admin/work",
    wait: ".kxd-product-page",
    role: "founder" as const,
  },
  {
    slug: "settings",
    path: "/admin/operations/settings",
    wait: ".kxd-product-page",
    role: "founder" as const,
  },
] as const;

async function main(): Promise<void> {
  const creds = loadIsolatedDevCreds();
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const outDir = path.join(OUT_ROOT, stamp);
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(120_000);

  let sessionRole: "founder" | "staff-bd" | null = null;

  async function ensureRole(role: "founder" | "staff-bd"): Promise<void> {
    if (sessionRole === role) return;
    await context.clearCookies();
    await page.goto(`${BASE}/admin/login`, { waitUntil: "domcontentloaded" });
    const cred =
      role === "staff-bd" ? creds.credentials.bds : creds.credentials.founder;
    await loginIsolatedAdmin(BASE, context.request, context, cred);
    sessionRole = role;
  }

  const report: Record<string, unknown> = {
    capturedAt: new Date().toISOString(),
    baseUrl: BASE,
    outDir,
    files: [] as string[],
    probes: [] as object[],
  };

  for (const pg of PAGES) {
    await ensureRole(pg.role);
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`${BASE}${pg.path}`, { waitUntil: "domcontentloaded" });
      await page.locator(pg.wait).first().waitFor({ timeout: 90_000, state: "visible" });
      await page.waitForFunction(
        () => document.documentElement.classList.contains("kxd-product-experience"),
        { timeout: 30_000 },
      );

      const probe = await page.evaluate(() => {
        const html = document.documentElement;
        return {
          product: html.classList.contains("kxd-product-experience"),
          canvas:
            getComputedStyle(html).getPropertyValue("--kxd-product-canvas").trim() ||
            getComputedStyle(html).backgroundColor,
        };
      });
      (report.probes as object[]).push({ page: pg.slug, viewport: vp.label, ...probe });

      const file = path.join(outDir, `${pg.slug}__${vp.label}.png`);
      await page.screenshot({ path: file, fullPage: true });
      (report.files as string[]).push(file);
    }
  }

  fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2));
  await browser.close();
  console.log(`Product foundation captures → ${outDir}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});