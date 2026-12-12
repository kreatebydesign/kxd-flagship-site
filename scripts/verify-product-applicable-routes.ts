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
import {
  assertPortalFamilyProbe,
  loginPortalUser,
} from "./lib/playwright-portal-login.ts";
import {
  loadProductCertManifest,
  PRODUCT_CERT_MANIFEST_PATH,
} from "../lib/product-certification/cert-manifest.ts";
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
const COVERAGE = path.join(process.cwd(), "docs/generated/product-route-coverage.json");
const OUT_DIR = path.join(process.cwd(), "storage/qa/product-route-certification");
const NAV_TIMEOUT_MS = Number(process.env.KXD_PRODUCT_ROUTE_NAV_MS ?? "45_000");
const ROUTE_DEADLINE_MS = Number(
  process.env.KXD_PRODUCT_ROUTE_DEADLINE_MS ?? String(NAV_TIMEOUT_MS * 3),
);
const PORTAL_CATCHALL_PROBE = "/portal/__product-cert-unmatched-path__";

async function withRouteDeadline<T>(promise: Promise<T>, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`route deadline exceeded (${ROUTE_DEADLINE_MS}ms): ${label}`)),
      ROUTE_DEADLINE_MS,
    );
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

type RouteRow = {
  path: string;
  kind: string;
  zone: string;
  architecture: string;
  roleHint: string;
  migrationStatus: string;
};

type CertRole =
  | "founder"
  | "bds"
  | "cds"
  | "portal_public"
  | "portal_client"
  | "portal_partner"
  | "admin_login";

type ResolveOutcome = {
  resolved: string | null;
  skipReason?: string;
  expectNotFound?: boolean;
};

const VIEWPORTS = [
  { label: "mobile-390", width: 390, height: 844 },
  { label: "laptop-1440", width: 1440, height: 900 },
  { label: "tablet-768", width: 768, height: 1024 },
  { label: "desktop-1920", width: 1920, height: 1080 },
] as const;

const PORTAL_PUBLIC_PATTERN =
  /^\/portal\/(login|forgot-password|recover|activate|invitation|invite|sign-in)/;

function resolveRoute(template: string): ResolveOutcome {
  const cert = loadProductCertManifest();
  if (template.includes("[") && !cert) {
    return { resolved: null, skipReason: "no_cert_manifest" };
  }

  if (template === "/portal/[...slug]") {
    return { resolved: PORTAL_CATCHALL_PROBE, expectNotFound: true };
  }

  const d = cert?.dynamic;
  if (template.startsWith("/contract/") && !d?.contractPublicToken) {
    return { resolved: null, skipReason: "missing_fixture_contract_public_token" };
  }
  if (template.startsWith("/proposal/") && !d?.proposalPublicToken) {
    return { resolved: null, skipReason: "missing_fixture_proposal_public_token" };
  }
  let dynamicId: string | null = null;
  if (template.includes("/audits/")) dynamicId = d?.auditId ? String(d.auditId) : null;
  else if (template.includes("/genesis/")) dynamicId = d?.genesisId ? String(d.genesisId) : null;
  else if (template.includes("/playbooks/runs/"))
    dynamicId = d?.playbookRunId ? String(d.playbookRunId) : null;
  else if (template.includes("/reels/")) dynamicId = d?.reelId ? String(d.reelId) : null;
  else if (template.includes("/portal/inventory/") && template.includes("[id]"))
    dynamicId = d?.inventoryVehicleId ? String(d.inventoryVehicleId) : null;
  else if (template.includes("/reports/")) dynamicId = d?.reportId ? String(d.reportId) : null;
  else if (template.includes("/sales/contracts/") || template.includes("/commercial/agreements/"))
    dynamicId = d?.contractId ? String(d.contractId) : null;
  else if (template.includes("/sales/conversion/"))
    dynamicId = d?.conversionId ? String(d.conversionId) : null;
  else if (template.includes("/staff/work/") || template === "/admin/work/[workId]")
    dynamicId = d?.workId ? String(d.workId) : null;
  else if (template.includes("/proposals/"))
    dynamicId = cert?.proposals.proposalId ? String(cert.proposals.proposalId) : null;
  else if (template.includes("/clients/"))
    dynamicId = cert?.clients.primaryClientId ? String(cert.clients.primaryClientId) : null;
  else if (template.includes("/portal/partner/leads/"))
    dynamicId = d?.partnerReferralId ? String(d.partnerReferralId) : null;
  else if (template.includes("[id]"))
    dynamicId = cert?.clients.primaryClientId ? String(cert.clients.primaryClientId) : null;

  const publicToken = template.startsWith("/contract/")
    ? d?.contractPublicToken
    : template.startsWith("/proposal/")
      ? d?.proposalPublicToken
      : d?.publicToken;

  const requestId = template.includes("/website-workspace/requests/")
    ? d?.websiteWorkspaceRequestId
    : d?.websiteReviewRequestId;

  const replacements: Record<string, string | null | undefined> = {
    "[leadId]": cert ? String(cert.leads.bdsPrimaryLeadId) : null,
    "[clientId]": cert?.clients.primaryClientId ? String(cert.clients.primaryClientId) : null,
    "[contractId]": d?.contractId ? String(d.contractId) : null,
    "[workId]": d?.workId ? String(d.workId) : null,
    "[provider]": d?.integrationProvider ?? "github",
    "[pathSlug]": d?.trainingPathSlug,
    "[lessonSlug]": d?.trainingLessonSlug,
    "[eventKey]": d?.calendarEventKey,
    "[inquiryKey]": d?.inquiryKey,
    "[requestId]": requestId,
    "[revisionId]": d?.websiteRevisionId,
    "[pageSlug]": d?.websitePageSlug,
    "[id]": dynamicId,
    "[referralKey]": d?.partnerReferralId ? String(d.partnerReferralId) : null,
    "[publicToken]": publicToken ?? null,
    "[documentId]": d?.documentId ? String(d.documentId) : null,
    "[templateId]": "1",
    "[clientSlug]": cert?.portal.clientSlug ?? d?.clientSlug ?? null,
    "[vehicleSlug]": "dev",
    "[slug]": cert?.portal.clientSlug ?? d?.clientSlug ?? null,
    "[segments]": "",
    "[draftId]": "1",
  };

  let out = template;
  for (const [token, value] of Object.entries(replacements)) {
    if (!out.includes(token)) continue;
    if ((value == null || value === "") && token !== "[segments]") {
      return { resolved: null, skipReason: `missing_fixture_${token}` };
    }
    out = out.replaceAll(token, value!);
  }
  if (out.includes("[")) {
    return { resolved: null, skipReason: "unresolved_dynamic_segment" };
  }
  return { resolved: out };
}

function isPortalPartnerRoute(path: string): boolean {
  if (path === "/portal/partner/activate") return false;
  if (path.startsWith("/portal/partnership")) return false;
  return path === "/portal/partner" || path.startsWith("/portal/partner/");
}

function roleForRoute(row: RouteRow): CertRole | "excluded" {
  if (row.zone === "payload-cms" || row.zone === "public-marketing") return "excluded";
  if (row.zone === "transactional") return "portal_public";
  if (row.path === "/admin/login" || row.path.startsWith("/admin/login/")) return "admin_login";
  if (row.zone === "client-portal") {
    if (
      PORTAL_PUBLIC_PATTERN.test(row.path) ||
      row.path === "/portal" ||
      row.path === "/portal/partner/activate"
    ) {
      return "portal_public";
    }
    if (isPortalPartnerRoute(row.path)) return "portal_partner";
    return "portal_client";
  }
  if (row.path.includes("/staff/oversight/") || row.path.includes("workspace-review")) {
    return "founder";
  }
  if (row.zone === "staff-operations") return "bds";
  if (row.roleHint.includes("staff") && !row.roleHint.includes("founder")) return "bds";
  return "founder";
}

function classifyHttpResult(
  code: number,
  role: CertRole,
  row: RouteRow,
  options?: { expectNotFound?: boolean },
): { status: string; detail: string } {
  if (code >= 500) return { status: "fail", detail: `HTTP ${code}` };
  if (code === 404 && options?.expectNotFound) {
    return { status: "pass", detail: "expected portal not-found (catch-all)" };
  }
  if (code === 404 && role === "portal_client" && isPortalPartnerRoute(row.path)) {
    return { status: "pass", detail: "expected client session blocked from partner route" };
  }
  if (code === 404 && role === "portal_partner" && row.path.startsWith("/portal/partnership")) {
    return { status: "pass", detail: "expected partner session blocked from client CES route" };
  }
  if (code === 404) return { status: "warn", detail: `HTTP ${code} (missing or gated record)` };
  if (code >= 300 && code < 400) {
    if (role === "portal_public" || role === "admin_login") {
      return { status: "pass", detail: `redirect HTTP ${code}` };
    }
    if (code === 307 || code === 308) {
      return { status: "pass", detail: `redirect HTTP ${code}` };
    }
  }
  if (code === 401 || code === 403) {
    if (
      (role === "portal_public" || role === "admin_login") &&
      row.zone === "client-portal"
    ) {
      return { status: "pass", detail: `expected auth denial HTTP ${code}` };
    }
    if (role === "portal_client" && isPortalPartnerRoute(row.path)) {
      return { status: "pass", detail: `expected partner auth boundary HTTP ${code}` };
    }
    return { status: "fail", detail: `HTTP ${code}` };
  }
  if (code >= 400) return { status: "fail", detail: `HTTP ${code}` };
  return { status: "pass", detail: "" };
}

async function gotoCertPath(
  page: import("playwright").Page,
  url: string,
  role: CertRole,
  ensureRole: (role: CertRole) => Promise<void>,
): Promise<Awaited<ReturnType<typeof page.goto>> | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await page.goto(url, {
        waitUntil: "commit",
        timeout: NAV_TIMEOUT_MS,
      });
    } catch (navErr) {
      const msg = navErr instanceof Error ? navErr.message : String(navErr);
      if (attempt === 0 && msg.includes("ERR_ABORTED")) {
        if (role !== "portal_public" && role !== "admin_login") await ensureRole(role);
        continue;
      }
      throw navErr;
    }
  }
  return null;
}

async function main(): Promise<void> {
  if (!fs.existsSync(PRODUCT_CERT_MANIFEST_PATH)) {
    console.error(`Missing ${PRODUCT_CERT_MANIFEST_PATH}. Run npm run ensure:product-certification-fixtures`);
    process.exit(1);
  }

  const coverage = JSON.parse(fs.readFileSync(COVERAGE, "utf8")) as { routes: RouteRow[] };
  const applicable = coverage.routes.filter(
    (r) => r.migrationStatus !== "excluded" && r.kind === "page",
  );

  const uniquePaths = new Set(applicable.map((r) => r.path));
  const limit = Number(process.env.KXD_PRODUCT_ROUTE_LIMIT ?? "0");
  const routeRows = (limit > 0 ? applicable.slice(0, limit) : applicable).map((row) => {
    const outcome = resolveRoute(row.path);
    return {
      ...row,
      resolved: outcome.resolved,
      skipReason: outcome.skipReason,
      expectNotFound: outcome.expectNotFound,
    };
  });

  const desktopRoutes = routeRows.filter((r) => r.resolved != null) as Array<
    RouteRow & { resolved: string; expectNotFound?: boolean }
  >;
  const unresolvedRoutes = routeRows.filter((r) => r.resolved == null);

  const byArch = new Map<string, (RouteRow & { resolved: string })>();
  for (const r of desktopRoutes) {
    if (!byArch.has(r.architecture)) byArch.set(r.architecture, r);
  }
  const archSamples = [...byArch.values()];

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const shotDir = path.join(OUT_DIR, stamp);
  fs.mkdirSync(shotDir, { recursive: true });

  const creds = PREVIEW ? null : loadIsolatedDevCreds();
  const cert = loadProductCertManifest();
  const previewSession = PREVIEW ? await launchPreviewContext() : null;
  const browser = previewSession?.browser ?? (await chromium.launch({ headless: true }));
  const context = previewSession?.context ?? (await browser.newContext());
  const page = await context.newPage();
  page.setDefaultTimeout(NAV_TIMEOUT_MS);
  page.setDefaultNavigationTimeout(NAV_TIMEOUT_MS);

  let sessionRole: CertRole | null = null;

  async function ensureRole(role: CertRole): Promise<void> {
    if (sessionRole === role) return;
    await context.clearCookies();
    if (PREVIEW) await reopenPreviewDeploymentProtection(context);
    await page.goto(`${BASE}/admin/login`, { waitUntil: "domcontentloaded" }).catch(() => undefined);

    if (role === "portal_client" && cert?.portal.clientUser) {
      await loginPortalUser(BASE, context.request, context, cert.portal.clientUser);
    } else if (role === "portal_partner" && cert?.portal.partnerUser) {
      await loginPortalUser(BASE, context.request, context, cert.portal.partnerUser);
    } else if (role === "portal_partner") {
      throw new Error("portal_partner route without partnerUser fixture in manifest");
    } else if (role === "founder") {
      if (PREVIEW) await loginPreviewOperator(context);
      else await loginIsolatedAdmin(BASE, context.request, context, creds!.credentials.founder);
    } else if (role === "bds") {
      if (PREVIEW) await loginPreviewBds(context);
      else await loginIsolatedAdmin(BASE, context.request, context, creds!.credentials.bds);
    } else if (role === "cds") {
      if (PREVIEW) await loginPreviewOperator(context);
      else await loginIsolatedAdmin(BASE, context.request, context, creds!.credentials.cds);
    }
    sessionRole = role;
  }

  const results: Array<Record<string, unknown>> = [];

  for (const row of unresolvedRoutes) {
    results.push({
      path: row.path,
      resolved: null,
      status: "skipped",
      reason: row.skipReason ?? "unresolved",
      viewport: "desktop",
    });
  }

  if (PREVIEW) {
    console.log(
      `Preview route cert: ${desktopRoutes.length} desktop routes (manifest portal users are SQLite-isolated; client/partner sessions skipped).`,
    );
  }

  for (const row of desktopRoutes) {
    const role = roleForRoute(row);
    if (role === "excluded") {
      results.push({ path: row.path, resolved: row.resolved, status: "skipped", reason: "excluded" });
      continue;
    }

    if (
      PREVIEW &&
      (role === "portal_client" || role === "portal_partner")
    ) {
      results.push({
        path: row.path,
        resolved: row.resolved,
        role,
        status: "skipped",
        reason: "preview-portal-manifest-isolated",
        detail: "Portal session routes use SQLite cert manifest; covered by preview staff-doc / portal-auth cert.",
        viewport: "desktop",
      });
      continue;
    }

    if (role === "portal_public" || role === "admin_login") {
      await context.clearCookies();
      if (PREVIEW) await reopenPreviewDeploymentProtection(context);
      sessionRole = null;
    } else {
      await ensureRole(role);
    }

    let status = "pass";
    let detail = "";
    const routeStartedAt = Date.now();
    try {
      process.stdout.write(`desktop ${row.path} → ${row.resolved} (${role})\n`);
      const res = await withRouteDeadline(
        gotoCertPath(page, `${BASE}${row.resolved}`, role, ensureRole),
        row.resolved,
      );
      const code = res?.status() ?? 0;
      const http = classifyHttpResult(code, role, row, {
        expectNotFound: row.expectNotFound,
      });
      status = http.status;
      detail = http.detail;

      const probeOk =
        status === "pass" &&
        !row.expectNotFound &&
        code !== 404 &&
        code < 400;
      if (probeOk && process.env.KXD_SALES_DEV_ISOLATED === "1") {
        await page.waitForLoadState("domcontentloaded", { timeout: 15_000 }).catch(() => undefined);
        if (role === "founder" || role === "bds" || role === "cds") {
          await page
            .waitForFunction(
              () =>
                document.documentElement instanceof Element &&
                (document.documentElement.classList.contains("kxd-product-experience") ||
                  document.documentElement.classList.contains("kxd-flagship-experience") ||
                  document.documentElement.classList.contains("kxd-product-family-portal")),
              { timeout: 8_000 },
            )
            .catch(() => undefined);
        }
        try {
          if (row.zone === "client-portal") {
            await assertPortalFamilyProbe(page, row.resolved);
          } else if (row.zone !== "transactional" && role !== "admin_login") {
            await assertIsolatedStudioExperienceProbe(page, row.resolved);
          }
        } catch (probeErr) {
          status = "warn";
          const msg = probeErr instanceof Error ? probeErr.message : String(probeErr);
          detail = detail ? `${detail}; ${msg}` : msg;
        }
      }

      if (status === "pass" && role !== "admin_login") {
        const layout = await page.evaluate(() => {
          const root = document.documentElement;
          if (!root) return { product: false, portal: false, overflow: 0 };
          return {
            product: root.classList.contains("kxd-product-experience"),
            portal: root.classList.contains("kxd-product-family-portal"),
            hybrid: root.classList.contains("kxd-founder-hybrid-root"),
            overflow: root.scrollWidth - root.clientWidth,
          };
        });
        if (
          !layout.product &&
          !layout.portal &&
          !layout.hybrid &&
          row.zone !== "transactional" &&
          row.zone !== "client-portal"
        ) {
          status = "warn";
          detail = detail || "missing product chrome class";
        }
        if (layout.overflow > 4) {
          status = status === "pass" ? "warn" : status;
          detail = `${detail}; h-overflow ${layout.overflow}px`.trim();
        }
      }
    } catch (e) {
      status = "fail";
      detail = e instanceof Error ? e.message : String(e);
    }
    const routeMs = Date.now() - routeStartedAt;
    process.stdout.write(`  done ${status} ${routeMs}ms${detail ? ` — ${detail}` : ""}\n`);
    results.push({
      path: row.path,
      resolved: row.resolved,
      role,
      status,
      detail,
      viewport: "desktop",
      durationMs: routeMs,
    });
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  for (const row of archSamples) {
    const role = roleForRoute(row);
    if (role === "excluded") continue;
    if (PREVIEW && (role === "portal_client" || role === "portal_partner")) continue;
    for (const vp of VIEWPORTS) {
      if (role === "portal_public" || role === "admin_login") {
        await context.clearCookies();
        if (PREVIEW) await reopenPreviewDeploymentProtection(context);
      } else {
        await ensureRole(role);
      }
      await page.setViewportSize({ width: vp.width, height: vp.height });
      try {
        await gotoCertPath(page, `${BASE}${row.resolved}`, role, ensureRole);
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

  const desktopResults = results.filter((r) => r.viewport === "desktop");
  const summary = {
    capturedAt: new Date().toISOString(),
    uniqueApplicableRoutes: uniquePaths.size,
    desktopExecutions: desktopResults.length,
    pass: desktopResults.filter((r) => r.status === "pass").length,
    warn: desktopResults.filter((r) => r.status === "warn").length,
    fail: desktopResults.filter((r) => r.status === "fail").length,
    skipped: desktopResults.filter((r) => r.status === "skipped").length,
    unresolvedFixture: unresolvedRoutes.length,
    architectureFamiliesSampled: archSamples.length,
    shotDir,
    manifestPath: PRODUCT_CERT_MANIFEST_PATH,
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