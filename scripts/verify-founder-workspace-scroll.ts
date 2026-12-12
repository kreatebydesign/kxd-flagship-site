/**
 * Founder workspace scroll — runtime certification (authenticated).
 * QA_BASE_URL=http://localhost:3014 npx tsx scripts/verify-founder-workspace-scroll.ts
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium, type Page } from "playwright";
const FOUNDER_WORKSPACE_MAIN_SELECTOR = ".kxd-os-app__main";

const BASE = (process.env.QA_BASE_URL?.trim() || "http://localhost:3014").replace(/\/$/, "");

function loadCreds(): { email: string; password: string } {
  const candidates = [
    join(process.cwd(), ".payload/local-founder-admin.credentials.json"),
    join(process.cwd(), "../../.payload/local-founder-admin.credentials.json"),
  ];
  for (const p of candidates) {
    if (!existsSync(p)) continue;
    const raw = JSON.parse(readFileSync(p, "utf8")) as { email?: string; password?: string };
    if (raw.email && raw.password) return { email: raw.email, password: raw.password };
  }
  throw new Error("Missing local founder credentials");
}

function loadStrategicPath(): string {
  const clientId = process.env.KXD_BATCH1_QA_CLIENT_ID?.trim() || "1";
  let contractId = process.env.KXD_STRATEGIC_QA_CONTRACT_ID?.trim();
  if (!contractId) {
    const fixturePath = join(process.cwd(), ".payload/experience-qa-fixtures.json");
    if (existsSync(fixturePath)) {
      const raw = JSON.parse(readFileSync(fixturePath, "utf8")) as {
        strategicAgreement?: { contractId?: number };
      };
      contractId = raw.strategicAgreement?.contractId
        ? String(raw.strategicAgreement.contractId)
        : undefined;
    }
  }
  contractId = contractId || "9";
  return `/admin/operations/client-command/${clientId}/commercial/strategic-agreement/${contractId}`;
}

const ROUTES: Array<{ label: string; path: string; expectPayrollAnchor?: boolean }> = [
  { label: "today", path: "/admin/operations/today" },
  { label: "work", path: "/admin/work" },
  { label: "clients", path: "/admin/operations/clients" },
  { label: "sales", path: "/admin/sales" },
  { label: "finance", path: "/admin/operations/accounts" },
  { label: "money-moves", path: "/admin/operations/money-moves" },
  { label: "agreements", path: "/admin/operations/commercial-agreements" },
  { label: "team", path: "/admin/operations/staff/oversight" },
  { label: "payroll", path: "/admin/operations/staff/oversight#payroll-review", expectPayrollAnchor: true },
  { label: "insights", path: "/admin/operations/intelligence" },
  { label: "settings", path: "/admin/operations/settings" },
  { label: "client-command", path: "/admin/operations/client-command/1" },
  { label: "strategic-agreement", path: loadStrategicPath() },
];

async function mainScrollTop(page: Page): Promise<number> {
  return page.evaluate((sel) => {
    const main = document.querySelector(sel);
    if (main instanceof HTMLElement) return Math.round(main.scrollTop);
    return Math.round(window.scrollY);
  }, FOUNDER_WORKSPACE_MAIN_SELECTOR);
}

async function login(page: Page, email: string, password: string) {
  const res = await fetch(`${BASE}/api/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(`Login failed: ${res.status}`);
  const token = res.headers.get("set-cookie")?.match(/payload-token=([^;]+)/)?.[1];
  if (!token) throw new Error("No payload-token");
  const host = new URL(BASE).hostname;
  await page.context().addCookies([
    {
      name: "payload-token",
      value: token,
      domain: host,
      path: "/",
      httpOnly: true,
      secure: false,
      sameSite: "Lax",
    },
  ]);
}

async function main() {
  const { email, password } = loadCreds();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const desktop = await context.newPage();
  await login(desktop, email, password);
  await desktop.setViewportSize({ width: 1440, height: 900 });

  const mobile = await context.newPage();
  await login(mobile, email, password);
  await mobile.setViewportSize({ width: 390, height: 844 });

  const results: Array<Record<string, unknown>> = [];
  let failed = false;

  // Seed scroll on Today so subsequent navigations are from a scrolled state.
  await desktop.goto(`${BASE}/admin/operations/today`, {
    waitUntil: "domcontentloaded",
    timeout: 120_000,
  });
  await desktop.waitForTimeout(400);
  await desktop.evaluate((sel) => {
    const main = document.querySelector(sel);
    if (main instanceof HTMLElement) main.scrollTop = 480;
  }, FOUNDER_WORKSPACE_MAIN_SELECTOR);

  for (const route of ROUTES) {
    for (const [vpLabel, page] of [
      ["desktop", desktop],
      ["mobile", mobile],
    ] as const) {
      await page.goto(`${BASE}${route.path}`, {
        waitUntil: "domcontentloaded",
        timeout: 120_000,
      });
      await page.waitForTimeout(route.expectPayrollAnchor ? 900 : 600);
      const immediate = await mainScrollTop(page);
      await page.waitForTimeout(800);
      const afterHydration = await mainScrollTop(page);

      const payrollOk = route.expectPayrollAnchor ? afterHydration > 40 : true;
      const topOk = route.expectPayrollAnchor ? true : afterHydration === 0 && immediate === 0;

      const pass = payrollOk && topOk;
      if (!pass) failed = true;

      results.push({
        route: route.label,
        viewport: vpLabel,
        path: route.path,
        immediate,
        afterHydration,
        expectPayrollAnchor: Boolean(route.expectPayrollAnchor),
        pass,
      });
    }
  }

  await browser.close();
  console.log(JSON.stringify(results, null, 2));
  if (failed) process.exit(1);
  console.log("Founder workspace scroll certification passed.");
}

void main();