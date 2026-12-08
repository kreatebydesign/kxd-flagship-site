/**
 * LOCAL SQLITE — unlock founder admin, preserve password when possible.
 * Does not mutate contracts or signing settings.
 */
import { randomBytes } from "node:crypto";
import { readFileSync, existsSync, writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { join } from "node:path";
import { getPayload } from "payload";
import config from "@payload-config";

const FOUNDER_EMAIL = "matt@kreatebydesign.com";
const BASE = process.env.KXD_RESTORE_BASE_URL ?? "http://localhost:3000";

function assertLocalSqlite() {
  const dbUri =
    process.env.DATABASE_URI?.trim() || process.env.DATABASE_URL?.trim();
  if (dbUri) {
    throw new Error("DATABASE_URI/DATABASE_URL set — refusing.");
  }
  if (process.env.KXD_ALLOW_LOCAL_FOUNDER_ADMIN !== "1") {
    throw new Error("Set KXD_ALLOW_LOCAL_FOUNDER_ADMIN=1");
  }
}

function readSavedPassword(): string | null {
  const credPath = join(process.cwd(), ".payload/local-founder-admin.credentials.json");
  if (!existsSync(credPath)) return null;
  const raw = JSON.parse(readFileSync(credPath, "utf8")) as { password?: string };
  const p = raw.password?.trim();
  if (!p || p.startsWith("(unchanged")) return null;
  return p;
}

function writeCredentials(password: string, userId: number, passwordChanged: boolean) {
  const payloadDir = join(process.cwd(), ".payload");
  const credPath = join(payloadDir, "local-founder-admin.credentials.json");
  const desktopDir = join(
    process.env.HOME || "",
    "Desktop",
    "Primal-Strategic-Agreement-V4-Review",
  );
  mkdirSync(desktopDir, { recursive: true });
  const desktopCredPath = join(desktopDir, "LOCAL-ADMIN-CREDENTIALS.txt");

  const meta = {
    email: FOUNDER_EMAIL,
    role: "admin",
    userId,
    createdAt: new Date().toISOString(),
    provisioned: "existing" as const,
    sqlite: process.env.PAYLOAD_SQLITE_PATH?.trim() || "file:./.payload/kxd.sqlite",
    note: "Local dev only. Rotate after review. Do not commit.",
    password,
  };
  writeFileSync(credPath, JSON.stringify(meta, null, 2));
  chmodSync(credPath, 0o600);

  const text = [
    "KXD OS — local founder admin (SQLite dev only)",
    `Email: ${FOUNDER_EMAIL}`,
    `Password: ${password}`,
    `User id: ${userId}`,
    passwordChanged ? "Password: reset during restore" : "Password: unchanged",
    "",
    "Login: http://localhost:3000/admin/login",
    "Agreement review: http://localhost:3000/admin/operations/client-command/1/commercial/strategic-agreement/1",
    "",
    "This file is for your machine only. Delete when no longer needed.",
  ].join("\n");
  writeFileSync(desktopCredPath, text);
  chmodSync(desktopCredPath, 0o600);

  console.log(`[restore] credential files updated (600): ${credPath}`);
  console.log(`[restore] desktop copy: ${desktopCredPath}`);
  console.log(`[restore] password_changed=${passwordChanged}`);
}

async function tryLogin(password: string): Promise<boolean> {
  const res = await fetch(`${BASE}/api/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: FOUNDER_EMAIL, password }),
  });
  return res.ok;
}

async function main() {
  assertLocalSqlite();
  const payload = await getPayload({ config });
  const found = await payload.find({
    collection: "users",
    where: { email: { equals: FOUNDER_EMAIL } },
    limit: 1,
    overrideAccess: true,
  });
  const doc = found.docs[0];
  if (!doc) {
    throw new Error("Founder user missing — run npm run ensure:local-founder-admin first.");
  }
  const userId = Number(doc.id);

  await payload.update({
    collection: "users",
    id: userId,
    data: {
      loginAttempts: 0,
      lockUntil: null,
      role: "admin",
      staffRole: "none",
    },
    overrideAccess: true,
  });
  console.log("[restore] unlocked login attempts for founder admin (Payload auth fields cleared).");

  let password = readSavedPassword();
  let passwordChanged = false;
  if (password && (await tryLogin(password))) {
    console.log("[restore] saved password accepted.");
    writeCredentials(password, userId, false);
  } else {
    password = randomBytes(18).toString("base64url");
    await payload.update({
      collection: "users",
      id: userId,
      data: { password },
      overrideAccess: true,
    });
    passwordChanged = true;
    if (!(await tryLogin(password))) {
      throw new Error("Login failed after password reset.");
    }
    console.log("[restore] password reset and login verified.");
    writeCredentials(password, userId, true);
  }

  const loginRes = await fetch(`${BASE}/api/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: FOUNDER_EMAIL, password }),
  });
  if (!loginRes.ok) throw new Error("Final login check failed.");
  const setCookie = loginRes.headers.getSetCookie?.() ?? [];
  const cookieHeader = setCookie.map((c) => c.split(";")[0]).join("; ");
  if (!cookieHeader) throw new Error("No session cookie from login.");

  const agreementUrl = `${BASE}/admin/operations/client-command/1/commercial/strategic-agreement/1`;
  const agreementRes = await fetch(agreementUrl, {
    headers: { Cookie: cookieHeader },
    redirect: "manual",
  });
  const agreementOk =
    agreementRes.status === 200 ||
    (agreementRes.status >= 300 && agreementRes.status < 400);
  console.log(`[restore] agreement_page_status=${agreementRes.status}`);

  const pdfRes = await fetch(
    `${BASE}/api/admin/operations/strategic-agreement/1/pdf`,
    { headers: { Cookie: cookieHeader } },
  );
  const pdfOk = pdfRes.ok && pdfRes.headers.get("content-type")?.includes("pdf");
  console.log(`[restore] draft_pdf_ok=${pdfOk} status=${pdfRes.status}`);

  if (!pdfOk) throw new Error("Draft PDF download check failed.");
  console.log(`[restore] agreement_url=${agreementUrl}`);
  console.log("[restore] done");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});