/**
 * Founder Work composer — opens dialog and checks founder scope + fields.
 * QA_BASE_URL=http://localhost:3014 npx tsx scripts/verify-work-composer-founder.ts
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

async function main() {
  const { email, password } = loadCreds();
  const loginRes = await fetch(`${BASE}/api/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!loginRes.ok) throw new Error("Login failed");
  const token = loginRes.headers.get("set-cookie")?.match(/payload-token=([^;]+)/)?.[1];
  if (!token) throw new Error("No payload-token");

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
  await page.goto(`${BASE}/admin/work`, { waitUntil: "domcontentloaded", timeout: 120_000 });
  await page.waitForFunction(
    () => document.documentElement.classList.contains("kxd-founder-hybrid-root"),
    { timeout: 12_000 },
  );
  const founderRoot = true;

  const trigger = page.locator(".kxd-os-work-composer-trigger").first();
  await trigger.click();
  await page.waitForSelector(".kxd-os-work-composer", { timeout: 15_000 });

  const composer = page.locator(".kxd-os-work-composer").last();
  const titleField = composer.getByRole("textbox", { name: "Work title" });
  const briefField = composer.getByRole("textbox", { name: /brief/i });
  await titleField.fill("QA fixture — close without saving");
  await briefField.fill("Composer field check only.");

  const submitBtn = composer.locator(".kxd-os-work-composer__submit");
  await submitBtn.waitFor({ state: "visible" });
  const enabled = await submitBtn.isEnabled();
  const primaryBg = await submitBtn.evaluate((el) => getComputedStyle(el).backgroundColor);

  const report = {
    founderRoot,
    composerOpen: (await composer.count()) > 0,
    submitEnabled: enabled,
    primaryBg,
  };
  console.log(JSON.stringify(report, null, 2));

  await browser.close();

  const goldish =
    primaryBg.includes("194") ||
    primaryBg.includes("170") ||
    primaryBg.includes("114") ||
    primaryBg.toLowerCase().includes("c2aa72");
  if (!founderRoot || !report.composerOpen || !enabled || !goldish) {
    process.exit(1);
  }
  console.log("Work composer founder smoke passed.");
}

void main();