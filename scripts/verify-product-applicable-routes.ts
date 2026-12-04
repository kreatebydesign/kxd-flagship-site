/**
 * Desktop smoke + architecture-family responsive samples for applicable product routes.
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import {
  assertIsolatedStudioExperienceProbe,
  loadIsolatedDevCreds,
  loginIsolatedAdmin,
} from "./lib/playwright-isolated-login.ts";

const BASE = (process.env.QA_BASE_URL?.trim() || "http://localhost:3001").replace(/\/$/, "");
const COVERAGE = path.join(process.cwd(), "docs/generated/product-route-coverage.json");
const OUT_DIR = path.join(process.cwd(), "storage/qa/product-route-certification");
const MANIFEST_PATH =
  process.env.KXD_SALES_REVIEW_MANIFEST_PATH?.trim() ||
  "/tmp/kxd-sales-intelligence-review-manifest.json";

type RouteRow = {
  path: string;
  kind: string;
  zone: string;
  architecture: string;
  roleHint: string;
  migrationStatus: string;
};

type Fixtures = {
  leadId: number;
  meetingPrepLeadId: number;
  documentId: number | null;
};

const VIEWPORTS = [
  { label: "mobile-390", width: 390, height: 844 },
  { label: "laptop-1440", width: 1440, height: 900 },
  { label: "tablet-768", width: 768, height: 1024 },
  { label: "desktop-1920", width: 1920, height: 1080 },
] as const;

function loadFixtures(): Fixtures {
  const fallback = { leadId: 1, meetingPrepLeadId: 1, documentId: null };
  if (!fs.existsSync(MANIFEST_PATH)) return fallback;
  try {
    const m = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8")) as {
      leads?: { bdsPrimaryLeadId?: number; meetingPrepLeadId?: number };
    };
    return {
      leadId: m.leads?.bdsPrimaryLeadId ?? 1,
      meetingPrepLeadId: m.leads?.meetingPrepLeadId ?? 1,
      documentId: null,
    };
  } catch {
    return fallback;
  }
}

function resolveRoute(template: string, fixtures: Fixtures): string | null {
  if (!template.includes("[")) return template;
  let out = template;
  const replacements: Record<string, string> = {
    "[leadId]": String(fixtures.leadId),
    "[id]": "1",
    "[publicToken]": "dev-token-skip",
    "[documentId]": fixtures.documentId ? String(fixtures.documentId) : "",
    "[templateId]": "1",
    "[clientSlug]": "dev",
    "[vehicleSlug]": "dev",
    "[slug]": "dev",
    "[segments]": "",
  };
  for (const [token, value] of Object.entries(replacements)) {
    if (out.includes(token)) {
      if (!value && token !== "[segments]") return null;
      out = out.replaceAll(token, value);
    }
  }
  if (out.includes("[")) return null;
  if (out.includes("dev-token-skip")) return null;
  return out;
}

function roleForRoute(row: RouteRow): "founder" | "bds" | "cds" | "skip" {
  if (row.zone === "payload-cms" || row.zone === "public-marketing") return "skip";
  if (row.zone === "client-portal") return "skip";
  if (row.zone === "authentication") return "skip";
  if (row.path.includes("/staff/oversight/") || row.path.includes("workspace-review")) {
    return "founder";
  }
  if (row.zone === "staff-operations") return "bds";
  if (row.roleHint.includes("staff") && !row.roleHint.includes("founder")) return "bds";
  return "founder";
}

async function main(): Promise<void> {
  const coverage = JSON.parse(fs.readFileSync(COVERAGE, "utf8")) as { routes: RouteRow[] };
  const fixtures = loadFixtures();
  const applicable = coverage.routes.filter(
    (r) => r.migrationStatus !== "excluded" && r.kind === "page",
  );

  const limit = Number(process.env.KXD_PRODUCT_ROUTE_LIMIT ?? "0");
  const desktopRoutes = (limit > 0 ? applicable.slice(0, limit) : applicable)
    .map((r) => ({ ...r, resolved: resolveRoute(r.path, fixtures) }))
    .filter((r) => r.resolved != null) as Array<RouteRow & { resolved: string }>;

  const byArch = new Map<string, (RouteRow & { resolved: string })>();
  for (const r of desktopRoutes) {
    if (!byArch.has(r.architecture)) byArch.set(r.architecture, r);
  }
  const archSamples = [...byArch.values()];

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const shotDir = path.join(OUT_DIR, stamp);
  fs.mkdirSync(shotDir, { recursive: true });

  const creds = loadIsolatedDevCreds();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(90_000);

  let sessionRole: string | null = null;

  async function ensureRole(role: "founder" | "bds" | "cds"): Promise<void> {
    if (sessionRole === role) return;
    await context.clearCookies();
    await page.goto(`${BASE}/admin/login`, { waitUntil: "domcontentloaded" });
    const cred =
      role === "cds"
        ? creds.credentials.cds
        : role === "bds"
          ? creds.credentials.bds
          : creds.credentials.founder;
    await loginIsolatedAdmin(BASE, context.request, context, cred);
    sessionRole = role;
  }

  const results: Array<Record<string, unknown>> = [];

  for (const row of desktopRoutes) {
    const role = roleForRoute(row);
    if (role === "skip") {
      results.push({ path: row.path, resolved: row.resolved, status: "skipped", reason: "role" });
      continue;
    }
    await ensureRole(role);
    let status = "pass";
    let detail = "";
    try {
      let res = null as Awaited<ReturnType<typeof page.goto>>;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          res = await page.goto(`${BASE}${row.resolved}`, { waitUntil: "domcontentloaded" });
          break;
        } catch (navErr) {
          const msg = navErr instanceof Error ? navErr.message : String(navErr);
          if (attempt === 0 && msg.includes("ERR_ABORTED")) {
            await ensureRole(role);
            continue;
          }
          throw navErr;
        }
      }
      const code = res?.status() ?? 0;
      if (code >= 400) {
        status = "fail";
        detail = `HTTP ${code}`;
      } else if (process.env.KXD_SALES_DEV_ISOLATED === "1") {
        await assertIsolatedStudioExperienceProbe(page, row.resolved);
      }
      const layout = await page.evaluate(() => ({
        product: document.documentElement.classList.contains("kxd-product-experience"),
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }));
      if (!layout.product && row.zone !== "transactional") {
        status = "warn";
        detail = detail || "missing kxd-product-experience";
      }
      if (layout.overflow > 4) {
        status = status === "pass" ? "warn" : status;
        detail = `${detail}; h-overflow ${layout.overflow}px`.trim();
      }
    } catch (e) {
      status = "fail";
      detail = e instanceof Error ? e.message : String(e);
    }
    results.push({ path: row.path, resolved: row.resolved, status, detail, viewport: "desktop" });
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  for (const row of archSamples) {
    const role = roleForRoute(row);
    if (role === "skip") continue;
    for (const vp of VIEWPORTS) {
      await ensureRole(role);
      await page.setViewportSize({ width: vp.width, height: vp.height });
      try {
        await page.goto(`${BASE}${row.resolved}`, { waitUntil: "domcontentloaded" });
        const safe = row.resolved.replace(/\//g, "_").slice(0, 80);
        await page.screenshot({
          path: path.join(shotDir, `${row.architecture}__${safe}__${vp.label}.png`),
          fullPage: true,
        });
        results.push({
          path: row.path,
          architecture: row.architecture,
          viewport: vp.label,
          status: "captured",
        });
      } catch (e) {
        results.push({
          path: row.path,
          architecture: row.architecture,
          viewport: vp.label,
          status: "capture-fail",
          detail: e instanceof Error ? e.message : String(e),
        });
      }
    }
  }

  await browser.close();

  const summary = {
    capturedAt: new Date().toISOString(),
    desktopChecked: desktopRoutes.length,
    pass: results.filter((r) => r.status === "pass").length,
    warn: results.filter((r) => r.status === "warn").length,
    fail: results.filter((r) => r.status === "fail").length,
    skipped: results.filter((r) => r.status === "skipped").length,
    architectureFamiliesSampled: archSamples.length,
    shotDir,
  };

  const report = { summary, results };
  fs.writeFileSync(path.join(OUT_DIR, "latest-report.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(summary, null, 2));

  if (summary.fail > 0) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});