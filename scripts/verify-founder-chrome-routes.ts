/**
 * Founder chrome smoke — header titles, quick actions, obsidian sidebar, monogram, finance anchors.
 * QA_BASE_URL=http://localhost:3014 npx tsx scripts/verify-founder-chrome-routes.ts
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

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

const ROUTES: Array<{ path: string; header: string }> = [
  { path: "/admin/operations/today", header: "Today" },
  { path: "/admin/work", header: "Work" },
  { path: "/admin/operations/clients", header: "Clients" },
  { path: "/admin/sales", header: "Sales" },
  { path: "/admin/operations/accounts", header: "Finance" },
  { path: "/admin/operations/money-moves", header: "Money moves" },
  { path: "/admin/operations/commercial-agreements", header: "Agreements" },
  { path: "/admin/operations/intelligence", header: "Insights" },
  { path: "/admin/operations/settings", header: "Settings" },
  { path: "/admin/operations/staff/oversight", header: "Team" },
  { path: "/admin/operations/staff/oversight#payroll-review", header: "Payroll" },
];

async function login(email: string, password: string) {
  const res = await fetch(`${BASE}/api/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(`Login failed: ${res.status}`);
  const token = res.headers.get("set-cookie")?.match(/payload-token=([^;]+)/)?.[1];
  if (!token) throw new Error("No payload-token");
  return token;
}

async function main() {
  const { email, password } = loadCreds();
  const token = await login(email, password);
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  await context.addCookies([
    {
      name: "payload-token",
      value: token,
      domain: new URL(BASE).hostname,
      path: "/",
      httpOnly: true,
      secure: false,
      sameSite: "Lax",
    },
  ]);

  const results: Array<Record<string, unknown>> = [];
  let failed = false;

  for (const route of ROUTES) {
    const page = await context.newPage();
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    const res = await page.goto(`${BASE}${route.path}`, {
      waitUntil: "domcontentloaded",
      timeout: 120_000,
    });
    if (route.path.includes("#payroll-review")) {
      await page.waitForFunction(
        () =>
          document.querySelector(".kxd-exec-header__current")?.textContent?.trim() ===
          "Payroll",
        { timeout: 12_000 },
      );
    } else {
      await page.waitForTimeout(700);
    }
    const status = res?.status() ?? 0;
    const header = (await page.locator(".kxd-exec-header__current").textContent())?.trim() ?? "";
    const quickActions = await page.locator(".kxd-os-quick-action-bar").count();
    const sidebarBg = await page
      .locator(".kxd-founder-hybrid .kxd-os-sidebar")
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor)
      .catch(() => "");
    const logoHeight = await page
      .locator(".kxd-exec-header__brand svg, .kxd-exec-header__brand img")
      .first()
      .evaluate((el) => {
        const box = el.getBoundingClientRect();
        return Math.round(box.height);
      })
      .catch(() => 0);
    const hash = await page.evaluate(() => window.location.hash);
    const scriptTagError = consoleErrors.some((e) => e.includes("script tag while rendering"));
    const row = {
      path: route.path,
      status,
      header,
      expectedHeader: route.header,
      quickActions,
      sidebarBg,
      logoHeight,
      hash,
      scriptTagError,
    };
    results.push(row);
    if (status !== 200 || header !== route.header || quickActions > 0 || logoHeight < 18) {
      failed = true;
    }
    if (scriptTagError) {
      console.warn(`Script-tag console error on ${route.path} (investigate; not blocking P1 smoke).`);
    }
    if (scriptTagError) {
      console.error(`Console errors on ${route.path}:`, consoleErrors.slice(0, 3));
    }
    await page.close();
  }

  await browser.close();
  console.log(JSON.stringify(results, null, 2));
  if (failed) process.exit(1);
  console.log("Founder chrome route smoke passed.");
}

void main();