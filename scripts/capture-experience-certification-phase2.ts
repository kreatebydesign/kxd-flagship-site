/**
 * KXD OS Experience — Phase 2 visual + theme certification (local QA only).
 *
 *   QA_BASE_URL=http://localhost:3014 \
 *   KXD_LOCAL_QA_EMAIL=... KXD_LOCAL_QA_PASSWORD=... \
 *   npx tsx scripts/capture-experience-certification-phase2.ts
 *
 * Optional: KXD_BATCH1_QA_CLIENT_ID, KXD_STRATEGIC_QA_CONTRACT_ID (default 9)
 */
import fs from "node:fs";
import path from "node:path";
import { chromium, type Page } from "playwright";

const BASE_URL = (process.env.QA_BASE_URL?.trim() || "http://localhost:3014").replace(/\/$/, "");
const OUT_ROOT = path.join(process.cwd(), "storage/perf/experience-certification-20261210");

const VIEWPORTS = [
  { label: "desktop", width: 1440, height: 900 },
  { label: "mobile", width: 390, height: 844 },
] as const;

const THEMES = ["light", "dark"] as const;

type RouteSpec = { slug: string; path: string; expectQuickActions?: boolean };

function loadClientId(): string {
  return process.env.KXD_BATCH1_QA_CLIENT_ID?.trim() || "1";
}

function loadContractId(): string {
  const env = process.env.KXD_STRATEGIC_QA_CONTRACT_ID?.trim();
  if (env) return env;
  const fixtureCandidates = [
    path.join(process.cwd(), ".payload/experience-qa-fixtures.json"),
    path.join(process.cwd(), "../../.payload/experience-qa-fixtures.json"),
  ];
  for (const fixturePath of fixtureCandidates) {
    if (!fs.existsSync(fixturePath)) continue;
    const raw = JSON.parse(fs.readFileSync(fixturePath, "utf8")) as {
      strategicAgreement?: { contractId?: number };
    };
    if (raw.strategicAgreement?.contractId) {
      return String(raw.strategicAgreement.contractId);
    }
  }
  return "9";
}

function loadLocalQaCreds(): { email: string; password: string } {
  const credCandidates = [
    path.join(process.cwd(), ".payload/local-founder-admin.credentials.json"),
    path.join(process.cwd(), "../../.payload/local-founder-admin.credentials.json"),
  ];
  const credPath = credCandidates.find((p) => fs.existsSync(p));
  if (credPath) {
    const raw = JSON.parse(fs.readFileSync(credPath, "utf8")) as {
      email?: string;
      password?: string;
    };
    if (raw.email && raw.password) return { email: raw.email, password: raw.password };
  }
  const email = process.env.KXD_LOCAL_QA_EMAIL?.trim();
  const password = process.env.KXD_LOCAL_QA_PASSWORD?.trim();
  if (email && password) return { email, password };
  throw new Error("Set KXD_LOCAL_QA_EMAIL/KXD_LOCAL_QA_PASSWORD or .payload/local-founder-admin.credentials.json");
}

async function login(page: Page) {
  const { email, password } = loadLocalQaCreds();
  const res = await fetch(`${BASE_URL}/api/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error("Payload login failed");
  const token = res.headers.get("set-cookie")?.match(/payload-token=([^;]+)/)?.[1];
  if (!token) throw new Error("No payload-token");
  const host = new URL(BASE_URL).hostname;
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

async function setTheme(page: Page, theme: (typeof THEMES)[number]) {
  await page.evaluate((t) => {
    document.documentElement.setAttribute("data-theme", t);
    document.documentElement.style.colorScheme = t;
    try {
      localStorage.setItem("kxd-theme", t);
    } catch {
      /* ignore */
    }
  }, theme);
}

async function injectA11y(page: Page) {
  await page.addScriptTag({
    url: "https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.2/axe.min.js",
  });
}

async function runA11y(page: Page, label: string) {
  return page.evaluate(async (contextLabel) => {
    const w = window as unknown as {
      axe?: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string }[] }> };
    };
    if (!w.axe) return { label: contextLabel, skipped: true, violationCount: 0 };
    const result = await w.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] },
    });
    return {
      label: contextLabel,
      skipped: false,
      violationCount: result.violations.length,
      ids: result.violations.slice(0, 8).map((v) => v.id),
    };
  }, label);
}

function buildRoutes(clientId: string, contractId: string): RouteSpec[] {
  return [
    { slug: "today", path: "/admin/operations/today" },
    { slug: "work", path: "/admin/work", expectQuickActions: false },
    { slug: "clients", path: "/admin/operations/clients", expectQuickActions: false },
    { slug: "client-command", path: `/admin/operations/client-command/${clientId}`, expectQuickActions: false },
    {
      slug: "strategic-agreement",
      path: `/admin/operations/client-command/${clientId}/commercial/strategic-agreement/${contractId}`,
      expectQuickActions: false,
    },
    { slug: "sales", path: "/admin/sales", expectQuickActions: false },
    { slug: "finance", path: "/admin/operations/accounts", expectQuickActions: false },
    { slug: "money-moves", path: "/admin/operations/money-moves", expectQuickActions: false },
    {
      slug: "agreements",
      path: "/admin/operations/commercial-agreements",
      expectQuickActions: false,
    },
    { slug: "payroll", path: "/admin/operations/staff/oversight#payroll-review", expectQuickActions: false },
    { slug: "team", path: "/admin/operations/staff/oversight", expectQuickActions: false },
    { slug: "insights", path: "/admin/operations/intelligence", expectQuickActions: false },
    { slug: "settings", path: "/admin/operations/settings", expectQuickActions: false },
    { slug: "staff-home", path: "/admin/operations/staff" },
  ];
}

async function main() {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const runDir = path.join(OUT_ROOT, stamp);
  const captureLabel = process.env.KXD_CAPTURE_LABEL?.trim() || "after-p0-phase2";
  const beforeDir = path.join(runDir, captureLabel);
  fs.mkdirSync(beforeDir, { recursive: true });

  const clientId = loadClientId();
  const contractId = loadContractId();
  const routes = buildRoutes(clientId, contractId);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  await login(page);

  const report: Record<string, unknown> = {
    capturedAt: new Date().toISOString(),
    baseUrl: BASE_URL,
    clientId,
    contractId,
    files: [] as string[],
    checks: [] as { name: string; pass: boolean; detail?: string }[],
    a11y: [] as Record<string, unknown>[],
  };

  for (const theme of THEMES) {
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of routes) {
        const url = `${BASE_URL}${route.path}`;
        const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120_000 });
        await setTheme(page, theme);
        await page.waitForTimeout(vp.width < 500 ? 500 : 250);
        const httpStatus = response?.status() ?? 0;

        const fileName = `${route.slug}__${theme}__${vp.label}.png`;
        const filePath = path.join(beforeDir, fileName);
        await page.screenshot({ path: filePath, fullPage: true });
        (report.files as string[]).push(filePath);

        const quickActions = await page.locator(".kxd-os-quick-action-bar").count();
        const intelHeader = await page.locator(".kxd-exec-header__intel").count();
        const financeSub = await page.locator(".kxd-founder-sidebar__sub-link").count();
        const breadcrumbs = await page.locator(".kxd-os-breadcrumbs").count();

        let pass = true;
        let detail = `status=${httpStatus}, quickActions=${quickActions}, intelHeader=${intelHeader}, financeSub=${financeSub}`;

        if (httpStatus !== 200) {
          pass = false;
          detail += " (expected HTTP 200)";
        }
        if (route.expectQuickActions === false && quickActions > 0) {
          pass = false;
          detail += " (expected no quick actions)";
        }
        if (route.slug === "insights" && vp.width >= 500 && intelHeader > 0) {
          pass = false;
          detail += " (duplicate header intel)";
        }
        const financeContexts = new Set([
          "finance",
          "money-moves",
          "agreements",
          "payroll",
        ]);
        if (financeContexts.has(route.slug) && financeSub < 2) {
          pass = false;
          detail += " (finance sub-nav missing)";
        }
        if (route.slug === "today" && financeSub > 0) {
          pass = false;
          detail += " (finance sub-nav should be collapsed)";
        }
        if (route.slug === "strategic-agreement") {
          if (httpStatus === 404) {
            detail += " (fixture missing — data blocker, not chrome)";
          } else if (breadcrumbs < 1) {
            pass = false;
            detail += " (breadcrumbs missing)";
          }
        }
        if (route.slug === "payroll") {
          const header = (await page.locator(".kxd-exec-header__current").textContent())?.trim();
          if (header !== "Payroll") {
            pass = false;
            detail += ` (header=${header ?? "?"})`;
          }
        }

        (report.checks as { name: string; pass: boolean; detail?: string }[]).push({
          name: `${route.slug}/${theme}/${vp.label}`,
          pass,
          detail,
        });

        if (theme === "light" && vp.label === "desktop" && route.slug === "strategic-agreement") {
          await injectA11y(page);
          const a11y = await runA11y(page, route.slug);
          (report.a11y as Record<string, unknown>[]).push(a11y);
        }
      }
    }
  }

  const manifest = path.join(runDir, "manifest.json");
  fs.writeFileSync(manifest, `${JSON.stringify(report, null, 2)}\n`);
  console.log(`Wrote ${manifest}`);

  const failed = (report.checks as { pass: boolean }[]).filter((c) => !c.pass).length;
  await browser.close();
  if (failed > 0) {
    console.error(`${failed} certification check(s) failed`);
    process.exit(1);
  }
  console.log("Experience certification capture passed.");
}

void main();