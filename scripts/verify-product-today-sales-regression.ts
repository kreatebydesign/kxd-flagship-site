/**
 * Captures fresh Today + Sales at 1440 and compares layout regions to approved baseline.
 * Uses Playwright screenshots + size/checksum sanity (not pixel-perfect without pixelmatch).
 */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { chromium } from "playwright";
import { loadIsolatedDevCreds, loginIsolatedAdmin } from "./lib/playwright-isolated-login.ts";

const BASE = (process.env.QA_BASE_URL?.trim() || "http://localhost:3001").replace(/\/$/, "");
const BASELINE = path.join(
  process.cwd(),
  "storage/qa/product-foundation-visual/2026-12-04T07-21-06-192Z",
);

const CHECKS = [
  { slug: "today", path: "/admin/operations/today", wait: ".kxd-product-today" },
  { slug: "sales", path: "/admin/sales", wait: ".kxd-product-sales" },
] as const;

function shaFile(p: string): string {
  return createHash("sha256").update(fs.readFileSync(p)).digest("hex");
}

async function main(): Promise<void> {
  for (const slug of ["today", "sales"]) {
    const base = path.join(BASELINE, `${slug}__laptop-1440.png`);
    if (!fs.existsSync(base)) {
      console.error(`Missing baseline: ${base}`);
      process.exit(1);
    }
  }

  const creds = loadIsolatedDevCreds();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto(`${BASE}/admin/login`, { waitUntil: "domcontentloaded" });
  await loginIsolatedAdmin(BASE, context.request, context, creds.credentials.founder);

  const outDir = path.join(process.cwd(), "storage/qa/product-regression-latest");
  fs.mkdirSync(outDir, { recursive: true });

  let failures = 0;

  for (const check of CHECKS) {
    await page.goto(`${BASE}${check.path}`, { waitUntil: "domcontentloaded" });
    await page.locator(check.wait).waitFor({ state: "visible", timeout: 90_000 });
    const fresh = path.join(outDir, `${check.slug}__laptop-1440.png`);
    await page.screenshot({ path: fresh, fullPage: true });

    const basePath = path.join(BASELINE, `${check.slug}__laptop-1440.png`);
    const baseStat = fs.statSync(basePath);
    const freshStat = fs.statSync(fresh);
    const sizeRatio = freshStat.size / baseStat.size;
    if (sizeRatio < 0.55 || sizeRatio > 1.8) {
      console.error(
        `${check.slug}: screenshot size diverged (${baseStat.size} → ${freshStat.size}). Inspect ${fresh}`,
      );
      failures += 1;
    } else {
      const sameHash = shaFile(basePath) === shaFile(fresh);
      if (sameHash) {
        console.log(`${check.slug}: identical to approved baseline hash.`);
      } else {
        console.log(
          `${check.slug}: size OK, hash differs (dynamic data expected). Compare visually: ${fresh} vs ${basePath}`,
        );
      }
    }

    const probe = await page.evaluate(() => ({
      product: document.documentElement.classList.contains("kxd-product-experience"),
      canvas: getComputedStyle(document.documentElement).getPropertyValue("--kxd-product-canvas").trim(),
    }));
    if (!probe.product || probe.canvas !== "#f6f6f4") {
      console.error(`${check.slug}: product probe failed`, probe);
      failures += 1;
    }
  }

  await browser.close();
  if (failures > 0) {
    console.error(`Today/Sales regression: ${failures} issue(s).`);
    process.exit(1);
  }
  console.log("Today/Sales regression probes passed. Review hash-diff screenshots if data changed.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});