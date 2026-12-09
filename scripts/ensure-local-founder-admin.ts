/**
 * LOCAL SQLITE ONLY — provision founder admin when users table is empty.
 * Does not reset DB or touch Neon.
 *
 *   KXD_SERVER_ONLY_SHIM=1 npx tsx --import ./scripts/shims/register-server-only.mjs scripts/ensure-local-founder-admin.ts
 *
 * Requires KXD_ALLOW_LOCAL_FOUNDER_ADMIN=1 and default .payload/kxd.sqlite (or explicit PAYLOAD_SQLITE_PATH).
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
    throw new Error(
      "[founder-admin] DATABASE_URI/DATABASE_URL is set — refusing (use isolated SQLite only).",
    );
  }
  if (process.env.KXD_ALLOW_LOCAL_FOUNDER_ADMIN !== "1") {
    throw new Error(
      "[founder-admin] Set KXD_ALLOW_LOCAL_FOUNDER_ADMIN=1 to confirm local provisioning.",
    );
  }
  const sqlitePath =
    process.env.PAYLOAD_SQLITE_PATH?.trim() || "file:./.payload/kxd.sqlite";
  if (!sqlitePath.includes("kxd.sqlite")) {
    throw new Error(
      `[founder-admin] Unexpected PAYLOAD_SQLITE_PATH: ${sqlitePath}`,
    );
  }
}

function writeCredentialsFile(password: string, userId: number, created: boolean) {
  const root = process.cwd();
  const payloadDir = join(root, ".payload");
  mkdirSync(payloadDir, { recursive: true });
  const credPath = join(payloadDir, "local-founder-admin.credentials.json");
  const desktopDir = join(
    process.env.HOME || "",
    "Desktop",
    "Primal-Strategic-Agreement-V4-Review",
  );
  mkdirSync(desktopDir, { recursive: true });
  const desktopCredPath = join(desktopDir, "LOCAL-ADMIN-CREDENTIALS.txt");

  const payload = {
    email: FOUNDER_EMAIL,
    role: "admin",
    userId,
    createdAt: new Date().toISOString(),
    provisioned: created ? "created" : "existing",
    sqlite:
      process.env.PAYLOAD_SQLITE_PATH?.trim() || "file:./.payload/kxd.sqlite",
    note: "Local dev only. Rotate after review. Do not commit.",
  };

  writeFileSync(credPath, JSON.stringify({ ...payload, password }, null, 2));
  chmodSync(credPath, 0o600);

  const text = [
    "KXD OS — local founder admin (SQLite dev only)",
    `Email: ${FOUNDER_EMAIL}`,
    `Password: ${password}`,
    `User id: ${userId}`,
    `Provisioned: ${payload.provisioned}`,
    "",
    "Login: http://localhost:3000/admin/login",
    "Agreement review: http://localhost:3000/admin/operations/client-command/1/commercial/strategic-agreement/1",
    "",
    "This file is for your machine only. Delete when no longer needed.",
  ].join("\n");
  writeFileSync(desktopCredPath, text);
  chmodSync(desktopCredPath, 0o600);

  console.log(`[founder-admin] Credentials written (mode 600):`);
  console.log(`  ${credPath}`);
  console.log(`  ${desktopCredPath}`);
}

async function main() {
  assertLocalSqlite();
  const payload = await getPayload({ config });

  const existing = await payload.find({
    collection: "users",
    where: { email: { equals: FOUNDER_EMAIL } },
    limit: 1,
    overrideAccess: true,
  });

  if (existing.docs.length > 0) {
    const doc = existing.docs[0]!;
    console.log(
      `[founder-admin] User already exists (id=${doc.id}, role=${doc.role}).`,
    );
    if (doc.role !== "admin") {
      await payload.update({
        collection: "users",
        id: doc.id,
        data: { role: "admin", staffRole: "none", displayName: "Matthew Lunger" },
        overrideAccess: true,
      });
      console.log("[founder-admin] Elevated to admin.");
    }
    writeCredentialsFile(
      "(unchanged — use your existing password or reset via Payload forgot-password)",
      Number(doc.id),
      false,
    );
    return;
  }

  const total = await payload.count({ collection: "users", overrideAccess: true });
  const password = randomBytes(18).toString("base64url");

  const created = await payload.create({
    collection: "users",
    data: {
      email: FOUNDER_EMAIL,
      password,
      displayName: "Matthew Lunger",
      role: "admin",
      staffRole: "none",
    },
    overrideAccess: true,
  });

  console.log(
    `[founder-admin] Created admin user id=${created.id} (users total was ${total.totalDocs}).`,
  );
  writeCredentialsFile(password, Number(created.id), true);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});