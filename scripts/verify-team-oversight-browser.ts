/**
 * Founder Team route — authenticated browser smoke (local port 3014).
 *   QA_BASE_URL=http://localhost:3014 npx tsx scripts/verify-team-oversight-browser.ts
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const BASE = (process.env.QA_BASE_URL?.trim() || "http://localhost:3014").replace(/\/$/, "");
const TEAM_PATH = "/admin/operations/staff/oversight";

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
  throw new Error("Missing local founder credentials file");
}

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
  const page = await context.newPage();
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => consoleErrors.push(err.message));

  const res = await page.goto(`${BASE}${TEAM_PATH}`, {
    waitUntil: "domcontentloaded",
    timeout: 120_000,
  });
  await page.waitForTimeout(1500);

  const status = res?.status() ?? 0;
  const founderHybrid = await page.locator(".kxd-founder-hybrid").count();
  const sidebarBg = await page
    .locator(".kxd-founder-hybrid .kxd-os-sidebar")
    .first()
    .evaluate((el) => getComputedStyle(el).backgroundColor)
    .catch(() => "");
  const title = await page.locator("h1, .kxd-os-page-header__title").first().textContent().catch(() => "");
  const payrollBanner = await page.getByRole("status").filter({ hasText: /Payroll ledger is not available/i }).count();
  const scriptTagError = consoleErrors.some((e) => e.includes("script tag while rendering"));

  await browser.close();

  console.log(JSON.stringify({ status, founderHybrid, sidebarBg, title: title?.trim(), payrollBanner, scriptTagError, consoleErrors }, null, 2));

  if (status !== 200) process.exit(1);
  if (founderHybrid < 1) process.exit(1);
  const obsidian =
    sidebarBg === "rgb(12, 11, 10)" || sidebarBg.toLowerCase() === "#0c0b0a";
  if (!obsidian) {
    console.error(`Expected obsidian founder sidebar, got ${sidebarBg}`);
    process.exit(1);
  }
  if (scriptTagError) process.exit(1);
  if (consoleErrors.some((e) => e.includes("STAFF_PAYROLL_BOOTSTRAP_FAILED"))) process.exit(1);
  console.log("Team oversight browser smoke passed.");
}

void main();