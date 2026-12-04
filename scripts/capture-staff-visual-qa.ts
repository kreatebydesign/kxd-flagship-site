/**
 * Staff visual acceptance captures (1440 + 390 priority).
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { loadIsolatedDevCreds, loginIsolatedAdmin } from "./lib/playwright-isolated-login.ts";

const BASE = (process.env.QA_BASE_URL?.trim() || "http://localhost:3001").replace(/\/$/, "");
const OUT_ROOT = path.join(process.cwd(), "storage/qa/product-staff-visual");

const PAGES = [
  { slug: "staff-today", path: "/admin/operations/staff", role: "bds" as const, wait: ".kxd-product-staff-today" },
  {
    slug: "staff-bd-sales",
    path: "/admin/operations/staff/sales",
    role: "bds" as const,
    wait: ".kxd-product-sales__layout",
  },
  {
    slug: "staff-cds-sales",
    path: "/admin/operations/staff/sales",
    role: "cds" as const,
    wait: ".kxd-product-sales__layout",
  },
  { slug: "staff-follow-ups", path: "/admin/operations/staff/sales/follow-ups", role: "bds" as const, wait: ".kxd-product-page" },
  { slug: "staff-meetings", path: "/admin/operations/staff/sales/meetings", role: "bds" as const, wait: ".kxd-product-page" },
  { slug: "staff-performance", path: "/admin/operations/staff/sales/performance", role: "bds" as const, wait: ".kxd-product-page" },
  { slug: "staff-earnings", path: "/admin/operations/staff/sales/earnings", role: "bds" as const, wait: ".kxd-product-page" },
  { slug: "staff-my-work", path: "/admin/operations/staff/my-work", role: "bds" as const, wait: ".kxd-product-page" },
  {
    slug: "workspace-review",
    path: "/admin/operations/staff/oversight/workspace-review",
    role: "founder" as const,
    wait: ".kxd-product-workspace-review",
  },
] as const;

const VIEWPORTS = [
  { label: "laptop-1440", width: 1440, height: 900 },
  { label: "mobile-390", width: 390, height: 844 },
  { label: "tablet-768", width: 768, height: 1024 },
  { label: "desktop-1920", width: 1920, height: 1080 },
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

  let sessionRole: "bds" | "cds" | "founder" | null = null;

  async function ensureRole(role: "bds" | "cds" | "founder"): Promise<void> {
    if (sessionRole === role) return;
    await context.clearCookies();
    const cred =
      role === "cds"
        ? creds.credentials.cds
        : role === "founder"
          ? creds.credentials.founder
          : creds.credentials.bds;
    await page.goto(`${BASE}/admin/login`, { waitUntil: "domcontentloaded" });
    await loginIsolatedAdmin(BASE, context.request, context, cred);
    sessionRole = role;
  }

  const report: Record<string, unknown> = {
    capturedAt: new Date().toISOString(),
    baseUrl: BASE,
    outDir,
    files: [] as string[],
  };

  for (const pg of PAGES) {
    await ensureRole(pg.role);
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`${BASE}${pg.path}`, { waitUntil: "domcontentloaded" });
      await page.locator(pg.wait).first().waitFor({ state: "visible" });
      const file = path.join(outDir, `${pg.slug}__${vp.label}.png`);
      await page.screenshot({ path: file, fullPage: true });
      (report.files as string[]).push(file);
    }
  }

  fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2));
  await browser.close();
  console.log(`Staff visual captures → ${outDir}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});