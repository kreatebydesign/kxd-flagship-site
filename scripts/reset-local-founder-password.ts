/**
 * LOCAL SQLITE ONLY — reset founder admin password and write credentials locally.
 * Does not print the password. Refuses when DATABASE_URI/DATABASE_URL is set.
 *
 *   KXD_ALLOW_LOCAL_FOUNDER_ADMIN=1 npm run reset:local-founder-password
 */
import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";
import { getPayload } from "payload";
import config from "@payload-config";

const FOUNDER_EMAIL = "matt@kreatebydesign.com";

function assertLocalSqlite() {
  const dbUri =
    process.env.DATABASE_URI?.trim() || process.env.DATABASE_URL?.trim();
  if (dbUri) {
    throw new Error("DATABASE_URI/DATABASE_URL set — refusing (local SQLite only).");
  }
  if (process.env.KXD_ALLOW_LOCAL_FOUNDER_ADMIN !== "1") {
    throw new Error("Set KXD_ALLOW_LOCAL_FOUNDER_ADMIN=1 to confirm local reset.");
  }
}

function writeCredentials(password: string, userId: number) {
  const payloadDir = join(process.cwd(), ".payload");
  mkdirSync(payloadDir, { recursive: true });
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
    "Password: reset via reset-local-founder-password.ts",
    "",
    "Login: http://localhost:3000/admin/login",
    "",
    "This file is for your machine only. Delete when no longer needed.",
  ].join("\n");
  writeFileSync(desktopCredPath, text);
  chmodSync(desktopCredPath, 0o600);

  console.log(`[reset] credentials written (mode 600): ${credPath}`);
  console.log(`[reset] desktop copy: ${desktopCredPath}`);
  console.log(`[reset] email=${FOUNDER_EMAIL} userId=${userId}`);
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
  const password = randomBytes(18).toString("base64url");

  await payload.update({
    collection: "users",
    id: userId,
    data: {
      password,
      loginAttempts: 0,
      lockUntil: null,
      role: "admin",
      staffRole: "none",
    },
    overrideAccess: true,
  });

  writeCredentials(password, userId);
  console.log("[reset] done — open credential files on this machine for the new password.");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});