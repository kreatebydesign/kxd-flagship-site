/**
 * Browser-session POST probe for staff document template create (isolated QA).
 *
 * Mirrors verify-integration-work-ui-mutations — credentials must match the DB
 * backing QA_BASE_URL. Refuses production DB flag.
 *
 *   STAFF_DOC_BROWSER_POST_QA=1 QA_BASE_URL=http://localhost:3014 \
 *     KXD_LOCAL_QA_EMAIL=... KXD_LOCAL_QA_PASSWORD=... \
 *     npx tsx scripts/verify-staff-document-template-browser-post.ts
 */
import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE_URL = (process.env.QA_BASE_URL?.trim() || "http://localhost:3019").replace(/\/$/, "");
const EMAIL = process.env.KXD_LOCAL_QA_EMAIL?.trim();
const PASSWORD = process.env.KXD_LOCAL_QA_PASSWORD?.trim();
const ENABLED = process.env.STAFF_DOC_BROWSER_POST_QA === "1";

async function main() {
  if (!ENABLED) {
    console.log(
      "\nverify:staff-document-template-browser-post — skipped (set STAFF_DOC_BROWSER_POST_QA=1)\n",
    );
    process.exit(0);
  }
  if (process.env.KXD_DATABASE_IS_PRODUCTION === "1") {
    throw new Error("Refusing browser template POST QA on production database.");
  }
  assert.ok(EMAIL && PASSWORD, "Set KXD_LOCAL_QA_EMAIL and KXD_LOCAL_QA_PASSWORD.");

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const loginRes = await context.request.post(`${BASE_URL}/api/users/login`, {
    data: { email: EMAIL, password: PASSWORD },
  });
  assert.equal(loginRes.status(), 200, "Payload login failed for QA operator.");

  const page = await context.newPage();
  await page.goto(`${BASE_URL}/admin/operations`, {
    waitUntil: "domcontentloaded",
    timeout: 120_000,
  });

  const runTag = `browser-post-${Date.now()}`;
  const probe = await page.evaluate(async (tag) => {
    const res = await fetch("/api/admin/staff/documents/operator/templates", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: `[QA disposable] Browser probe ${tag}`,
        body: `Browser-session auth probe ${tag}.`,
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

  console.log(
    probe.status === 200 && probe.body.success && probe.body.id
      ? `  ✔ Browser POST template create (id=${probe.body.id})`
      : `  ✗ Browser POST template create — status=${probe.status} err=${probe.body.error ?? "—"}`,
  );

  await browser.close();

  if (!(probe.status === 200 && probe.body.success && probe.body.id)) {
    process.exit(1);
  }
  console.log("\nStaff document browser template POST check passed.\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});