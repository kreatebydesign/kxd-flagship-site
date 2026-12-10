/**
 * Pixel comparison on fixed chrome regions for approved screens (layout stability).
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { chromium } from "playwright";
import { loadIsolatedDevCreds, loginIsolatedAdmin } from "./lib/playwright-isolated-login.ts";

const BASE = (process.env.QA_BASE_URL?.trim() || "http://localhost:3001").replace(/\/$/, "");
const OUT_DIR = path.join(process.cwd(), "storage/qa/product-regression-latest");
const MAX_DIFF_RATIO = Number(process.env.KXD_VISUAL_MAX_DIFF_RATIO ?? "0.035");

type Check = {
  slug: string;
  path: string;
  wait: string;
  role: "founder" | "bds";
  baselineDir: string;
  /** top, height of strip to compare (shell chrome) */
  region: { top: number; height: number; width: number };
};

const CHECKS: Check[] = [
  {
    slug: "today",
    path: "/admin/operations/today",
    wait: ".kxd-product-today",
    role: "founder",
    baselineDir: path.join(process.cwd(), "storage/qa/product-foundation-visual/2026-12-04T07-21-06-192Z"),
    region: { top: 0, height: 220, width: 1440 },
  },
  {
    slug: "sales",
    path: "/admin/sales",
    wait: ".kxd-product-sales",
    role: "founder",
    baselineDir: path.join(process.cwd(), "storage/qa/product-foundation-visual/2026-12-04T07-21-06-192Z"),
    region: { top: 0, height: 260, width: 1440 },
  },
  {
    slug: "staff-today",
    path: "/admin/operations/staff",
    wait: ".kxd-product-staff-today",
    role: "bds",
    baselineDir: path.join(process.cwd(), "storage/qa/product-staff-today-approved"),
    region: { top: 0, height: 220, width: 1440 },
  },
];

async function pixelDiffRatio(basePng: string, freshPng: string, region: Check["region"]): Promise<number> {
  const extract = async (file: string) => {
    const img = sharp(file);
    const meta = await img.metadata();
    const width = Math.min(region.width, meta.width ?? region.width);
    const height = Math.min(region.height, (meta.height ?? region.height) - region.top);
    return img
      .extract({ left: 0, top: region.top, width, height })
      .raw()
      .toBuffer({ resolveWithObject: true });
  };

  const [a, b] = await Promise.all([extract(basePng), extract(freshPng)]);
  if (a.info.width !== b.info.width || a.info.height !== b.info.height) {
    return 1;
  }
  const channels = a.info.channels ?? 3;
  const pixels = a.info.width * a.info.height;
  let diff = 0;
  for (let i = 0; i < a.data.length; i += channels) {
    const dr = Math.abs(a.data[i]! - b.data[i]!);
    const dg = Math.abs(a.data[i + 1]! - b.data[i + 1]!);
    const db = Math.abs(a.data[i + 2]! - b.data[i + 2]!);
    if (dr + dg + db > 36) diff += 1;
  }
  return diff / pixels;
}

async function main(): Promise<void> {
  const creds = loadIsolatedDevCreds();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  let session: "founder" | "bds" | null = null;

  fs.mkdirSync(OUT_DIR, { recursive: true });
  let failures = 0;

  for (const check of CHECKS) {
    const baseline = path.join(check.baselineDir, `${check.slug}__laptop-1440.png`);
    if (!fs.existsSync(baseline)) {
      console.error(`Missing baseline ${baseline}`);
      failures += 1;
      continue;
    }

    if (session !== check.role) {
      await context.clearCookies();
      await page.goto(`${BASE}/admin/login`, { waitUntil: "domcontentloaded" });
      await loginIsolatedAdmin(
        BASE,
        context.request,
        context,
        check.role === "bds" ? creds.credentials.bds : creds.credentials.founder,
      );
      session = check.role;
    }

    await page.goto(`${BASE}${check.path}`, { waitUntil: "domcontentloaded" });
    await page.locator(check.wait).waitFor({ state: "visible", timeout: 90_000 });
    const fresh = path.join(OUT_DIR, `${check.slug}__laptop-1440.png`);
    await page.screenshot({ path: fresh, fullPage: true });

    const ratio = await pixelDiffRatio(baseline, fresh, check.region);
    if (ratio > MAX_DIFF_RATIO) {
      console.error(
        `${check.slug}: chrome region diff ${(ratio * 100).toFixed(2)}% exceeds ${(MAX_DIFF_RATIO * 100).toFixed(1)}%`,
      );
      failures += 1;
    } else {
      console.log(`${check.slug}: chrome region diff ${(ratio * 100).toFixed(2)}% within tolerance.`);
    }
  }

  await browser.close();
  if (failures > 0) {
    process.exit(1);
  }
  console.log("Approved-screen pixel chrome regression passed.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});