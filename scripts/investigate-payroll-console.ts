/**
 * Capture console errors on founder payroll route (local diagnosis).
 * QA_BASE_URL=http://localhost:3014 npx tsx scripts/investigate-payroll-console.ts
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
  const page = await browser.newPage();
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.context().addCookies([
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

  await page.goto(`${BASE}/admin/operations/staff/oversight#payroll-review`, {
    waitUntil: "networkidle",
    timeout: 120_000,
  });
  await page.waitForTimeout(1500);

  const scriptNodes = await page.evaluate(() => {
    const scripts = [...document.querySelectorAll("script")];
    return scripts.map((s) => ({
      id: s.id,
      src: s.getAttribute("src"),
      inline: Boolean(s.textContent?.trim()),
    }));
  });

  await browser.close();

  const scriptTagNoise = errors.filter((e) => e.includes("script tag while rendering"));
  console.log(
    JSON.stringify(
      {
        errorCount: errors.length,
        scriptTagNoise,
        otherErrors: errors.filter((e) => !e.includes("script tag while rendering")).slice(0, 8),
        scriptNodes: scriptNodes.slice(0, 12),
      },
      null,
      2,
    ),
  );
}

void main();