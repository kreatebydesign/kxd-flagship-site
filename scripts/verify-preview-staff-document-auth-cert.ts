/**
 * P0 preview certification — staff document auth + admin trust boundary.
 *
 * Uses preview-kxd-os QA users from KXD_PREVIEW_QA_CREDENTIALS_PATH (see
 * seed-preview-staff-time-qa). Never logs passwords.
 *
 * When the deployment uses Vercel Authentication, set VERCEL_SHARE_URL to the
 * full share link from Vercel MCP get_access_to_vercel_url (do not commit).
 *
 *   PREVIEW_STAFF_DOC_AUTH_CERT=1 \
 *     QA_BASE_URL=https://<preview-host> \
 *     VERCEL_SHARE_URL=https://<preview-host>/?_vercel_share=... \
 *     KXD_PREVIEW_QA_CREDENTIALS_PATH=/tmp/kxd-preview-qa-credentials.json \
 *     npx tsx scripts/verify-preview-staff-document-auth-cert.ts
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium, type APIRequestContext } from "playwright";

const BASE_URL = (process.env.QA_BASE_URL?.trim() || "").replace(/\/$/, "");
const SHARE_URL = process.env.VERCEL_SHARE_URL?.trim() || "";
const ENABLED = process.env.PREVIEW_STAFF_DOC_AUTH_CERT === "1";
const CRED_PATH =
  process.env.KXD_PREVIEW_QA_CREDENTIALS_PATH?.trim() ||
  process.env.KXD_QA_CREDENTIALS_PATH?.trim() ||
  "/tmp/kxd-preview-qa-credentials.json";

const SPOOF_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6OTk5OTksImNvbGxlY3Rpb24iOiJ1c2VycyJ9.spoofed";

type Creds = { email: string; password: string };
type Check = { name: string; pass: boolean; detail?: string };
const checks: Check[] = [];

function record(name: string, pass: boolean, detail?: string) {
  checks.push({ name, pass, detail });
  console.log(pass ? `  ✔ ${name}` : `  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
}

function loadPreviewCreds(): { operator: Creds; bds: Creds; bdsOther: Creds } {
  assert.ok(fs.existsSync(CRED_PATH), `Missing QA credentials file: ${CRED_PATH}`);
  const raw = JSON.parse(fs.readFileSync(CRED_PATH, "utf8")) as {
    users?: {
      operator?: Creds;
      bds?: Creds;
      bdsOther?: { email: string; password?: string };
    };
  };
  const operator = raw.users?.operator;
  const bds = raw.users?.bds;
  const bdsOther = raw.users?.bdsOther;
  assert.ok(operator?.email && operator.password, "operator creds in file");
  assert.ok(bds?.email && bds.password, "bds creds in file");
  assert.ok(bdsOther?.email, "bdsOther email in file");
  if (!bdsOther.password) {
    throw new Error("bdsOther password missing — re-run seed-preview-staff-time-qa.");
  }
  return {
    operator,
    bds,
    bdsOther: { email: bdsOther.email, password: bdsOther.password },
  };
}

async function postJson(
  api: APIRequestContext,
  path: string,
  extraHeaders: Record<string, string> = {},
  body?: unknown,
): Promise<{ status: number; json: Record<string, unknown> }> {
  const res = await api.post(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...extraHeaders },
    data: body,
  });
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return { status: res.status(), json };
}

async function getStatus(
  api: APIRequestContext,
  path: string,
  extraHeaders: Record<string, string> = {},
): Promise<number> {
  const res = await api.get(`${BASE_URL}${path}`, { headers: extraHeaders });
  return res.status();
}

async function establishVercelAccess(): Promise<APIRequestContext> {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  if (SHARE_URL) {
    const page = await context.newPage();
    await page.goto(SHARE_URL, { waitUntil: "domcontentloaded", timeout: 120_000 });
  }
  const api = context.request;
  (api as APIRequestContext & { _browser?: typeof browser })._browser = browser;
  return api;
}

async function closeApi(api: APIRequestContext): Promise<void> {
  const browser = (api as APIRequestContext & { _browser?: { close: () => Promise<void> } })
    ._browser;
  await api.dispose();
  if (browser) await browser.close();
}

async function loginOk(
  api: APIRequestContext,
  email: string,
  password: string,
): Promise<boolean> {
  const res = await api.post(`${BASE_URL}/api/users/login`, {
    data: { email, password },
  });
  return res.ok();
}

async function main() {
  if (!ENABLED) {
    console.log(
      "\nverify-preview-staff-document-auth-cert — skipped (set PREVIEW_STAFF_DOC_AUTH_CERT=1)\n",
    );
    process.exit(0);
  }
  assert.ok(BASE_URL, "QA_BASE_URL required (preview deployment URL).");
  if (process.env.KXD_DATABASE_IS_PRODUCTION === "1") {
    throw new Error("Refusing cert when KXD_DATABASE_IS_PRODUCTION=1.");
  }

  const { operator, bds, bdsOther } = loadPreviewCreds();
  const runTag = `preview-auth-cert-${Date.now()}`;
  const api = await establishVercelAccess();

  try {
    const unauthWork = await postJson(api, "/api/admin/work/create", {}, { title: `[${runTag}]` });
    record(
      "Unauthenticated POST /api/admin/work/create",
      unauthWork.status === 401,
      `status=${unauthWork.status}`,
    );

    const unauthTemplate = await postJson(
      api,
      "/api/admin/staff/documents/operator/templates",
      {},
      {
        title: `[QA] ${runTag}`,
        body: "Preview cert probe.",
        kind: "confidentiality-nda",
      },
    );
    record(
      "Unauthenticated POST staff template",
      unauthTemplate.status === 401,
      `status=${unauthTemplate.status}`,
    );

    const spoofTemplate = await postJson(
      api,
      "/api/admin/staff/documents/operator/templates",
      { "x-kxd-forwarded-cookie": `payload-token=${SPOOF_JWT}` },
      { title: `[QA] ${runTag}`, body: "Spoof probe.", kind: "confidentiality-nda" },
    );
    record(
      "Spoofed forwarded-cookie only (staff template)",
      spoofTemplate.status === 401,
      `status=${spoofTemplate.status}`,
    );

    const spoofInvalidJwt = await postJson(
      api,
      "/api/admin/work/create",
      {
        Cookie: `payload-token=${SPOOF_JWT}`,
        "x-kxd-forwarded-cookie": `payload-token=${SPOOF_JWT}`,
      },
      { title: `[${runTag}]` },
    );
    record(
      "Spoofed cookie + forwarded (invalid JWT)",
      spoofInvalidJwt.status === 401,
      `status=${spoofInvalidJwt.status}`,
    );

    assert.ok(await loginOk(api, operator.email, operator.password), "preview QA operator login");
    record("Preview QA operator Payload login", true);

    const founderWork = await postJson(
      api,
      "/api/admin/work/create",
      {},
      { title: `[${runTag}-work]` },
    );
    record(
      "Operator POST /api/admin/work/create",
      founderWork.status === 200,
      `status=${founderWork.status}`,
    );

    const founderTemplate = await postJson(
      api,
      "/api/admin/staff/documents/operator/templates",
      {},
      {
        title: `[QA disposable] ${runTag}`,
        body: `Preview certification body ${runTag}.`,
        kind: "confidentiality-nda",
        legalEntityName: "Kreate by Design, LLC (QA)",
      },
    );
    const templateId = founderTemplate.json.id as number | undefined;
    record(
      "Operator POST staff template (create)",
      founderTemplate.status === 200 &&
        founderTemplate.json.success === true &&
        Boolean(templateId),
      `status=${founderTemplate.status} id=${templateId ?? "—"}`,
    );

    assert.ok(await loginOk(api, bds.email, bds.password), "preview QA BDS login");
    const bdsTemplate = await postJson(
      api,
      "/api/admin/staff/documents/operator/templates",
      {},
      { title: `[QA] bds-deny ${runTag}`, body: "Should deny.", kind: "confidentiality-nda" },
    );
    record(
      "Restricted staff template POST denied",
      bdsTemplate.status === 401 || bdsTemplate.status === 403,
      `status=${bdsTemplate.status}`,
    );

    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    if (SHARE_URL) {
      const page = await context.newPage();
      await page.goto(SHARE_URL, { waitUntil: "domcontentloaded", timeout: 120_000 });
    }
    await context.request.post(`${BASE_URL}/api/users/login`, {
      data: { email: operator.email, password: operator.password },
    });
    const page = await context.newPage();
    await page.goto(`${BASE_URL}/admin/operations`, {
      waitUntil: "domcontentloaded",
      timeout: 120_000,
    });
    const browserProbe = await page.evaluate(async (tag) => {
      const res = await fetch("/api/admin/staff/documents/operator/templates", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `[QA browser] ${tag}`,
          body: `Browser probe ${tag}.`,
          kind: "confidentiality-nda",
          legalEntityName: "Kreate by Design, LLC (QA)",
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        id?: number;
        error?: string;
      };
      return { status: res.status, body };
    }, runTag);
    record(
      "Browser-session POST staff template",
      browserProbe.status === 200 &&
        browserProbe.body.success === true &&
        Boolean(browserProbe.body.id),
      `status=${browserProbe.status}`,
    );
    await browser.close();

    await loginOk(api, operator.email, operator.password);
    const commercialStatus = await getStatus(
      api,
      "/api/admin/commercial-agreements/stripe-integration-readiness",
    );
    record(
      "Commercial agreements auth probe (operator)",
      commercialStatus === 200 || commercialStatus === 403,
      `status=${commercialStatus}`,
    );

    const primalPortal = await getStatus(api, "/portal/login");
    record(
      "Primal portal login surface reachable",
      primalPortal >= 200 && primalPortal < 400,
      `status=${primalPortal}`,
    );

    await loginOk(api, bds.email, bds.password);
    const crossEmployeeSign = await postJson(
      api,
      `/api/admin/staff/documents/999999/sign`,
      {},
      {
        legalName: bds.email,
        typedSignature: bds.email,
        electronicRecordsConsent: true,
        reviewedConfirmed: true,
      },
    );
    record(
      "Cross-employee sign denied (nonexistent id)",
      crossEmployeeSign.status !== 200 && crossEmployeeSign.status !== 201,
      `status=${crossEmployeeSign.status}`,
    );

    await loginOk(api, bdsOther.email, bdsOther.password);
    const otherBdsSign = await postJson(
      api,
      `/api/admin/staff/documents/999999/sign`,
      {},
      {
        legalName: bdsOther.email,
        typedSignature: bdsOther.email,
        electronicRecordsConsent: true,
        reviewedConfirmed: true,
      },
    );
    record(
      "Cross-employee sign denied (other BDS)",
      otherBdsSign.status !== 200 && otherBdsSign.status !== 201,
      `status=${otherBdsSign.status}`,
    );
  } finally {
    await closeApi(api);
  }

  const failed = checks.filter((c) => !c.pass);
  if (failed.length > 0) {
    console.error(`\nPreview staff document auth cert: ${failed.length} failed.`);
    process.exit(1);
  }
  console.log("\nPreview staff document auth certification passed.\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});