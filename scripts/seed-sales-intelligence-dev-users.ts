/**
 * Isolated SQLite / local Postgres only. Requires KXD_SALES_DEV_ISOLATED=1.
 * Writes credentials to /tmp (never committed).
 */
import crypto from "node:crypto";
import fs from "node:fs";
import { getPayload } from "payload";
import config from "../payload.config.ts";
import {
  assertSalesIntelligenceIsolatedDatabase,
  salesIntelligenceVerifyEmail,
} from "../lib/sales-intelligence/dev/isolated-env.ts";

const OUT =
  process.env.KXD_SALES_DEV_CREDENTIALS_PATH?.trim() ||
  "/tmp/kxd-sales-intelligence-dev-credentials.json";

type RoleSpec = {
  tag: string;
  displayName: string;
  role: "admin" | "editor";
  staffRole:
    | "none"
    | "business_development_specialist"
    | "client_development_specialist"
    | "operations_coordinator";
};

const ROLES: RoleSpec[] = [
  { tag: "founder", displayName: "Dev Founder", role: "admin", staffRole: "none" },
  { tag: "bds", displayName: "Dev Tyler (BDS)", role: "editor", staffRole: "business_development_specialist" },
  { tag: "cds", displayName: "Dev Cathy (CDS)", role: "editor", staffRole: "client_development_specialist" },
  { tag: "unauthorized", displayName: "Dev Unauthorized", role: "editor", staffRole: "operations_coordinator" },
];

async function main(): Promise<void> {
  assertSalesIntelligenceIsolatedDatabase();
  const payload = await getPayload({ config });
  const credentials: Record<string, { email: string; password: string }> = {};

  for (const spec of ROLES) {
    const email = salesIntelligenceVerifyEmail(spec.tag);
    const password = crypto.randomBytes(18).toString("base64url");
    const found = await payload.find({
      collection: "users",
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const data = {
      email,
      displayName: spec.displayName,
      role: spec.role,
      staffRole: spec.staffRole,
      password,
      staffOnboardingCompletedAt: new Date().toISOString(),
    };
    if (found.docs[0]) {
      await payload.update({
        collection: "users",
        id: found.docs[0].id,
        data: data as never,
        overrideAccess: true,
      });
    } else {
      await payload.create({
        collection: "users",
        data: data as never,
        overrideAccess: true,
      });
    }
    credentials[spec.tag] = { email, password };
  }

  fs.writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), credentials }, null, 2));
  console.log(`Sales intelligence dev credentials written to ${OUT}`);
  console.log("Emails only (passwords in file):");
  for (const [tag, c] of Object.entries(credentials)) {
    console.log(`  ${tag}: ${c.email}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});