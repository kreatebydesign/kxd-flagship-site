/**
 * Verify the four integrated release migrations via the guarded Payload runner on an
 * isolated Postgres URL (e.g. Neon branch cloned from production main).
 *
 *   KXD_MIGRATION_VERIFY_DATABASE_URL=postgres://… \
 *   KXD_CONFIRM_PRODUCTION_MIGRATE=1 \
 *   KXD_SERVER_ONLY_SHIM=1 \
 *   npx tsx --import ./scripts/shims/register-server-only.mjs scripts/verify-integrated-release-migrations.ts
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import pg from "pg";

const RELEASE_MIGRATIONS = [
  "20261203_sales_intelligence_s2_s3_radar",
  "20261205_sales_stage_b_c_closure",
  "20261209_sales_prospect_suppressions",
  "20261212_sales_leads_intelligence_qualification_fields",
] as const;

const REQUIRED_COLUMNS = [
  "location",
  "internal_priority",
  "founder_meeting_state",
  "proposal_readiness",
] as const;

async function main(): Promise<void> {
  const uri = process.env.KXD_MIGRATION_VERIFY_DATABASE_URL?.trim() || "";
  if (!uri) {
    console.error("KXD_MIGRATION_VERIFY_DATABASE_URL required (isolated branch only).");
    process.exit(1);
  }
  const hostOk =
    uri.includes("rc-migration-verify") ||
    uri.includes("br-dawn-heart") ||
    uri.includes("ep-divine-mud");
  if (!hostOk && process.env.KXD_MIGRATION_VERIFY_ALLOW !== "1") {
    console.error(
      "Refusing: URL must target an isolated verify branch (or set KXD_MIGRATION_VERIFY_ALLOW=1).",
    );
    process.exit(1);
  }

  const client = new pg.Client({ connectionString: uri });
  await client.connect();

  const beforeCount = await client.query<{ n: string }>(`SELECT count(*)::text AS n FROM sales_leads`);
  const beforeIds = await client.query<{ id: number }>(
    `SELECT id FROM sales_leads ORDER BY id LIMIT 5`,
  );
  const beforeMigrations = await client.query<{ name: string }>(
    `SELECT name FROM payload_migrations WHERE name = ANY($1::text[])`,
    [RELEASE_MIGRATIONS as unknown as string[]],
  );
  await client.end();

  process.env.DATABASE_URI = uri;
  process.env.DATABASE_URL = uri;
  delete process.env.PAYLOAD_SQLITE_PATH;
  process.env.KXD_CONFIRM_PRODUCTION_MIGRATE = "1";

  process.env.KXD_SERVER_ONLY_SHIM = "1";
  process.env.NODE_ENV = "production";
  process.env.PAYLOAD_MIGRATING = "true";
  process.env.CI = "true";
  const migrate = spawnSync(
    "node",
    [
      "--import",
      "./scripts/shims/register-server-only.mjs",
      "--import",
      "tsx",
      "scripts/run-payload-migrate.ts",
      "production",
    ],
    {
      cwd: process.cwd(),
      env: { ...process.env, NODE_OPTIONS: "--no-deprecation" },
      stdio: ["pipe", "inherit", "inherit"],
      shell: false,
      input: "y\n",
    },
  );
  if (migrate.status !== 0) process.exit(migrate.status ?? 1);

  const after = new pg.Client({ connectionString: uri });
  await after.connect();
  const afterCount = await after.query<{ n: string }>(`SELECT count(*)::text AS n FROM sales_leads`);
  const afterMigrations = await after.query<{ name: string }>(
    `SELECT name FROM payload_migrations WHERE name = ANY($1::text[]) ORDER BY name`,
    [RELEASE_MIGRATIONS as unknown as string[]],
  );
  const cols = await after.query<{ column_name: string }>(
    `SELECT column_name FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'sales_leads'
       AND column_name = ANY($1::text[])`,
    [REQUIRED_COLUMNS as unknown as string[]],
  );
  await after.end();

  const payload = {
    verifiedAt: new Date().toISOString(),
    runner: "npm run migrate:production",
    salesLeadsBefore: Number(beforeCount.rows[0]?.n ?? 0),
    salesLeadsAfter: Number(afterCount.rows[0]?.n ?? 0),
    sampleLeadIdsBefore: beforeIds.rows.map((r) => r.id),
    migrationsBefore: beforeMigrations.rows.map((r) => r.name),
    migrationsAfter: afterMigrations.rows.map((r) => r.name),
    salesLeadsColumnsPresent: cols.rows.map((r) => r.column_name).sort(),
    recordsPreserved: beforeCount.rows[0]?.n === afterCount.rows[0]?.n,
    pass:
      beforeCount.rows[0]?.n === afterCount.rows[0]?.n &&
      afterMigrations.rows.length === RELEASE_MIGRATIONS.length &&
      cols.rows.length === REQUIRED_COLUMNS.length,
  };

  const outDir = path.join(process.cwd(), "storage/qa/schema-audit");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "integrated-release-migration-runner-verify.json");
  fs.writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`);
  console.log(JSON.stringify(payload, null, 2));
  if (!payload.pass) process.exit(1);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});