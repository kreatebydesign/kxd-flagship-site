/**
 * Verifies isolated dev serves Flagship canvas without manual preview cookies.
 * Includes direct navigation, refresh, and staff session probes.
 */
import assert from "node:assert/strict";
import { chromium } from "playwright";
import {
  assertFlagshipRuntimeProbe,
  loadIsolatedDevCreds,
  loginIsolatedAdmin,
} from "./lib/playwright-isolated-login.ts";

const BASE = process.env.QA_BASE_URL?.trim() || "http://localhost:3001";

const FOUNDER_PATHS = [
  "/admin/operations/today",
  "/admin/sales",
  "/admin/sales/discover",
  "/admin/sales/leads",
  "/admin/operations/staff/oversight/workspace-review",
] as const;

async function main(): Promise<void> {
  const creds = loadIsolatedDevCreds();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(90_000);

  await page.goto(`${BASE}/admin/login`, { waitUntil: "domcontentloaded", timeout: 120_000 });
  await loginIsolatedAdmin(BASE, context.request, context, creds.credentials.founder);

  const previewCookies = (await context.cookies()).filter((c) =>
    c.name.includes("flagship"),
  );
  assert.equal(
    previewCookies.some((c) => c.name === "kxd_flagship_preview" && c.value === "1"),
    false,
    "fresh session must not depend on kxd_flagship_preview=1",
  );

  for (const path of FOUNDER_PATHS) {
    await page.goto(`${BASE}${path}`, { waitUntil: "domcontentloaded", timeout: 90_000 });
    assert.match(page.url(), new RegExp(path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), `${path} should load`);
    await assertFlagshipRuntimeProbe(page, path);
  }

  await page.goto(`${BASE}/admin/operations/today`, { waitUntil: "domcontentloaded" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await assertFlagshipRuntimeProbe(page, "/admin/operations/today (refresh)");

  await context.clearCookies();
  await loginIsolatedAdmin(BASE, context.request, context, creds.credentials.cds);
  await page.goto(`${BASE}/admin/operations/staff/sales`, {
    waitUntil: "domcontentloaded",
  });
  await assertFlagshipRuntimeProbe(page, "/admin/operations/staff/sales (CDS)");

  await browser.close();
  console.log("PASS flagship runtime default (API login, refresh, staff)");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});