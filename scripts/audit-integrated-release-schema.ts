/**
 * Read-only schema drift audit for integrated RC (Sales + intelligence fields).
 * Outputs JSON to storage/qa/schema-audit/integrated-release-schema-audit.json
 *
 * Set DATABASE_URI to preview or use KXD_SALES_STAGING_DATABASE_URL via cert env merge.
 */
import fs from "node:fs";
import path from "node:path";
import pg from "pg";
import { mergeCertEnvIntoProcess } from "./lib/load-gitignored-cert-env.ts";

const EXPECTED_SALES_LEADS_COLUMNS = [
  "location",
  "internal_priority",
  "founder_meeting_state",
  "proposal_readiness",
] as const;

const EXPECTED_SALES_STATUS_VALUES = [
  "new",
  "discovery",
  "qualified",
  "meeting-scheduled",
  "proposal",
  "negotiation",
  "follow-up",
  "nurturing",
  "won",
  "lost",
] as const;

const EXPECTED_SALES_TABLES = [
  "sales_leads",
  "sales_meeting_bookings",
  "sales_achievement_events",
  "sales_radar_reviews",
  "sales_prospect_suppressions",
  "sales_lead_assignment_events",
  "kxd_service_catalog_items",
  "kxd_brand_document_templates",
] as const;

async function main(): Promise<void> {
  mergeCertEnvIntoProcess();
  const uri =
    process.env.KXD_SALES_STAGING_DATABASE_URL?.trim() ||
    process.env.DATABASE_URI?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    "";
  if (!uri) {
    console.error("DATABASE_URI or KXD_SALES_STAGING_DATABASE_URL required");
    process.exit(1);
  }
  if (/br-[a-z0-9-]+-main/i.test(uri) && process.env.KXD_SCHEMA_AUDIT_ALLOW_PROD_META !== "1") {
    console.error("Refusing production main URL. Set KXD_SCHEMA_AUDIT_ALLOW_PROD_META=1 for read-only metadata only.");
    process.exit(1);
  }

  const client = new pg.Client({ connectionString: uri });
  await client.connect();

  const columns = await client.query<{ column_name: string }>(
    `SELECT column_name FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'sales_leads'
     ORDER BY ordinal_position`,
  );
  const colSet = new Set(columns.rows.map((r) => r.column_name));

  const statusEnum = await client.query<{ enumlabel: string }>(
    `SELECT e.enumlabel FROM pg_type t
     JOIN pg_enum e ON t.oid = e.enumtypid
     WHERE t.typname = 'enum_sales_leads_status'
     ORDER BY e.enumsortorder`,
  );
  const statusSet = new Set(statusEnum.rows.map((r) => r.enumlabel));

  const tables = await client.query<{ table_name: string }>(
    `SELECT table_name FROM information_schema.tables
     WHERE table_schema = 'public' AND table_name = ANY($1::text[])`,
    [EXPECTED_SALES_TABLES as unknown as string[]],
  );
  const tableSet = new Set(tables.rows.map((r) => r.table_name));

  const migrations = await client.query<{ name: string }>(
    `SELECT name FROM payload_migrations
     WHERE name IN (
       '20261203_sales_intelligence_s2_s3_radar',
       '20261205_sales_stage_b_c_closure',
       '20261209_sales_prospect_suppressions',
       '20261212_sales_leads_intelligence_qualification_fields'
     )
     ORDER BY name`,
  );

  const missingColumns = EXPECTED_SALES_LEADS_COLUMNS.filter((c) => !colSet.has(c));
  const missingStatusValues = EXPECTED_SALES_STATUS_VALUES.filter((v) => !statusSet.has(v));
  const missingTables = EXPECTED_SALES_TABLES.filter((t) => !tableSet.has(t));

  const payload = {
    auditedAt: new Date().toISOString(),
    hostHint: uri.includes("ep-frosty-bonus") ? "preview-kxd-os" : "other",
    salesLeadsColumnCount: colSet.size,
    missingSalesLeadsColumns: missingColumns,
    missingSalesStatusEnumValues: missingStatusValues,
    missingSalesTables: missingTables,
    appliedReleaseMigrations: migrations.rows.map((r) => r.name),
    pass: missingColumns.length === 0 && missingStatusValues.length === 0 && missingTables.length === 0,
  };

  const outDir = path.join(process.cwd(), "storage/qa/schema-audit");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "integrated-release-schema-audit.json");
  fs.writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`);

  console.log(JSON.stringify(payload, null, 2));
  await client.end();
  if (!payload.pass) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});