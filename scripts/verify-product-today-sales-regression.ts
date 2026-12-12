/**
 * Captures approved screens at 1440 and compares to baselines (size + hash sanity).
 * Pixel-perfect diff is a follow-up; this catches major layout/canvas regressions.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { chromium, type BrowserContext } from "playwright";
import { loadIsolatedDevCreds, loginIsolatedAdmin } from "./lib/playwright-isolated-login.ts";
import { isPreviewProductCert, previewBaseUrl } from "./lib/preview-product-cert-env.ts";
import {
  launchPreviewContext,
  loginPreviewBds,
  loginPreviewOperator,
  reopenPreviewDeploymentProtection,
} from "./lib/playwright-preview-session.ts";

const PREVIEW = isPreviewProductCert();
const BASE = PREVIEW
  ? previewBaseUrl()
  : (process.env.QA_BASE_URL?.trim() || "http://localhost:3001").replace(/\/$/, "");
const FOUNDER_BASELINE = path.join(
  process.cwd(),
  "storage/qa/product-foundation-visual/2026-12-04T07-21-06-192Z",
);

const CHECKS = [
  {
    slug: "today",
    path: "/admin/operations/today",
    wait: ".kxd-product-today",
    baselineDir: FOUNDER_BASELINE,
    role: "founder" as const,
  },
  {
    slug: "sales",
    path: "/admin/sales",
    wait: ".kxd-product-sales",
    baselineDir: FOUNDER_BASELINE,
    role: "founder" as const,
  },
  {
    slug: "staff-today",
    path: "/admin/operations/staff",
    wait: ".kxd-product-staff-today",
    baselineDir: path.join(process.cwd(), "storage/qa/product-staff-today-approved"),
    role: "bds" as const,
  },
] as const;

function shaFile(p: string): string {
  return createHash("sha256").update(fs.readFileSync(p)).digest("hex");
}

async function ensureRole(
  context: BrowserContext,
  page: Awaited<ReturnType<BrowserContext["newPage"]>>,
  role: "founder" | "bds",
  current: { role: "founder" | "bds" | null },
  creds: ReturnType<typeof loadIsolatedDevCreds> | null,
): Promise<void> {
  if (current.role === role) return;
  await context.clearCookies();
  if (PREVIEW) {
    await reopenPreviewDeploymentProtection(context);
    if (role === "bds") await loginPreviewBds(context);
    else await loginPreviewOperator(context);
  } else {
    assert.ok(creds, "isolated creds required");
    await page.goto(`${BASE}/admin/login`, { waitUntil: "domcontentloaded" });
    await loginIsolatedAdmin(
      BASE,
      context.request,
      context,
      role === "bds" ? creds.credentials.bds : creds.credentials.founder,
    );
  }
  current.role = role;
}

async function main(): Promise<void> {
  if (!PREVIEW) {
    for (const check of CHECKS) {
      const base = path.join(check.baselineDir, `${check.slug}__laptop-1440.png`);
      if (!fs.existsSync(base)) {
        console.error(`Missing baseline: ${base}`);
        process.exit(1);
      }
    }
  } else {
    console.log("Preview runtime smoke mode (KXD_PREVIEW_PRODUCT_CERT=1): no localhost baselines.");
  }

  const creds = PREVIEW ? null : loadIsolatedDevCreds();
  const previewSession = PREVIEW
    ? await launchPreviewContext({ width: 1440, height: 900 })
    : null;
  const browser = previewSession?.browser ?? (await chromium.launch({ headless: true }));
  const context =
    previewSession?.context ??
    (await browser.newContext({ viewport: { width: 1440, height: 900 } }));
  const page = await context.newPage();
  if (PREVIEW) {
    page.setDefaultNavigationTimeout(120_000);
    page.setDefaultTimeout(120_000);
  }
  const session = { role: null as "founder" | "bds" | null };

  const outDir = path.join(process.cwd(), "storage/qa/product-regression-latest");
  fs.mkdirSync(outDir, { recursive: true });

  let failures = 0;

  for (const check of CHECKS) {
    await ensureRole(context, page, check.role, session, creds);
    await page.goto(`${BASE}${check.path}`, { waitUntil: "domcontentloaded" });
    const waitSel = `${check.wait}, .kxd-os-app__main`;
    await page.locator(waitSel).first().waitFor({ state: "visible", timeout: 90_000 });
    const fresh = path.join(outDir, `${check.slug}__laptop-1440.png`);
    await page.screenshot({ path: fresh, fullPage: true });

    if (!PREVIEW) {
      const basePath = path.join(check.baselineDir, `${check.slug}__laptop-1440.png`);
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
            `${check.slug}: size OK, hash differs (dynamic data possible). Compare: ${fresh} vs ${basePath}`,
          );
        }
      }
    }

    const probe = await page.evaluate(() => ({
      hybrid: document.documentElement.classList.contains("kxd-founder-hybrid-root"),
      product: document.documentElement.classList.contains("kxd-product-experience"),
      mainPane: document.querySelector(".kxd-os-app__main") != null,
    }));
    if (PREVIEW) {
      if (!probe.mainPane) {
        console.error(`${check.slug}: preview smoke failed (no main pane)`, probe);
        failures += 1;
      } else {
        console.log(`${check.slug}: preview smoke OK`, probe);
      }
    } else if (!probe.product || !probe.mainPane) {
      console.error(`${check.slug}: product probe failed`, probe);
      failures += 1;
    }
  }

  await browser.close();
  if (failures > 0) {
    console.error(`Approved-screen regression: ${failures} issue(s).`);
    process.exit(1);
  }
  console.log("Approved-screen regression probes passed. Review hash-diff screenshots if data changed.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});