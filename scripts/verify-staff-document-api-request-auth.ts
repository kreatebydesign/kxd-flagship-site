/**
 * P0 — Staff document operator API auth (localhost / isolated QA only).
 *
 * Confirms inbound Request propagation for template POST mutations and that
 * spoofed forwarded-cookie headers cannot authenticate without a valid JWT.
 *
 *   STAFF_DOC_API_AUTH_QA=1 QA_BASE_URL=http://localhost:3019 \
 *     npx tsx scripts/verify-staff-document-api-request-auth.ts
 */
import assert from "node:assert/strict";

const BASE_URL = (process.env.QA_BASE_URL?.trim() || "http://localhost:3019").replace(/\/$/, "");
const ENABLED = process.env.STAFF_DOC_API_AUTH_QA === "1";

const FOUNDER_EMAIL = process.env.KXD_LOCAL_QA_EMAIL?.trim() || "demo-operator@localhost.invalid";
const STAFF_EMAIL = "qa-bds-restricted@localhost.invalid";
const PASSWORD = process.env.KXD_LOCAL_QA_PASSWORD?.trim() || "LocalReview2026!";
const SPOOF_JWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6OTk5OTksImNvbGxlY3Rpb24iOiJ1c2VycyJ9.spoofed";

type Check = { name: string; pass: boolean; detail?: string };

const checks: Check[] = [];

function record(name: string, pass: boolean, detail?: string) {
  checks.push({ name, pass, detail });
  console.log(pass ? `  ✔ ${name}` : `  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
}

async function loginCookie(email: string): Promise<string | null> {
  const res = await fetch(`${BASE_URL}/api/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: PASSWORD }),
  });
  if (!res.ok) return null;
  return res.headers.get("set-cookie")?.match(/payload-token=([^;]+)/)?.[1] ?? null;
}

async function postTemplate(headers: Record<string, string> = {}): Promise<{
  status: number;
  body: { success?: boolean; id?: number; error?: string };
}> {
  const runTag = `auth-qa-${Date.now()}`;
  const res = await fetch(`${BASE_URL}/api/admin/staff/documents/operator/templates`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify({
      title: `[QA disposable] Staff doc auth probe ${runTag}`,
      body: `Isolated auth verification body ${runTag}. Not a production agreement.`,
      kind: "confidentiality-nda",
      legalEntityName: "Kreate by Design, LLC (QA)",
    }),
  });
  let body: { success?: boolean; id?: number; error?: string } = {};
  try {
    body = (await res.json()) as typeof body;
  } catch {
    body = {};
  }
  return { status: res.status, body };
}

async function main() {
  if (!ENABLED) {
    console.log(
      "\nverify:staff-document-api-request-auth — skipped (set STAFF_DOC_API_AUTH_QA=1)\n",
    );
    process.exit(0);
  }

  if (process.env.KXD_DATABASE_IS_PRODUCTION === "1") {
    throw new Error("Refusing staff document API auth QA on production database.");
  }

  const unauth = await postTemplate();
  record("Unauthenticated template POST", unauth.status === 401, `status=${unauth.status}`);

  const spoofForwardedOnly = await postTemplate({
    "x-kxd-forwarded-cookie": `payload-token=${SPOOF_JWT}`,
  });
  record(
    "Spoofed forwarded-cookie only (no valid JWT)",
    spoofForwardedOnly.status === 401,
    `status=${spoofForwardedOnly.status}`,
  );

  const founderToken = await loginCookie(FOUNDER_EMAIL);
  assert.ok(founderToken, "founder login");
  const founderPost = await postTemplate({ Cookie: `payload-token=${founderToken}` });
  record(
    "Founder template POST persists draft",
    founderPost.status === 200 && founderPost.body.success === true && Boolean(founderPost.body.id),
    `status=${founderPost.status} id=${founderPost.body.id ?? "—"} err=${founderPost.body.error ?? "—"}`,
  );

  const staffToken = await loginCookie(STAFF_EMAIL);
  assert.ok(staffToken, "restricted staff login");
  const staffPost = await postTemplate({ Cookie: `payload-token=${staffToken}` });
  record(
    "Restricted staff template POST denied",
    staffPost.status === 401 || staffPost.status === 403,
    `status=${staffPost.status} err=${staffPost.body.error ?? "—"}`,
  );

  const forwardedMirror = await postTemplate({
    Cookie: `payload-token=${founderToken}`,
    "x-kxd-forwarded-cookie": `payload-token=${founderToken}`,
  });
  record(
    "Founder POST with cookie + middleware-style forwarded header",
    forwardedMirror.status === 200 && forwardedMirror.body.success === true,
    `status=${forwardedMirror.status}`,
  );

  const failed = checks.filter((c) => !c.pass);
  if (failed.length > 0) {
    console.error(`\nStaff document API request auth: ${failed.length} failed.`);
    process.exit(1);
  }
  console.log("\nStaff document API request auth checks passed.\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});