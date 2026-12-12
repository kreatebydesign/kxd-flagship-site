/**
 * Prospect suppression registry — founder-managed acquisition blocks.
 * Additive only.
 */
import { MigrateDownArgs, MigrateUpArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "sales_prospect_suppressions" (
      "id" serial PRIMARY KEY NOT NULL,
      "label" varchar NOT NULL,
      "status" varchar DEFAULT 'active' NOT NULL,
      "reason" varchar NOT NULL,
      "linked_client_id" integer REFERENCES "clients"("id") ON DELETE SET NULL,
      "recorded_at" timestamp(3) with time zone,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "sales_prospect_suppressions_company_names" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL REFERENCES "sales_prospect_suppressions"("id") ON DELETE CASCADE,
      "id" varchar PRIMARY KEY NOT NULL,
      "value" varchar NOT NULL
    );
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "sales_prospect_suppressions_domains" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL REFERENCES "sales_prospect_suppressions"("id") ON DELETE CASCADE,
      "id" varchar PRIMARY KEY NOT NULL,
      "value" varchar NOT NULL
    );
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "sales_prospect_suppressions_emails" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL REFERENCES "sales_prospect_suppressions"("id") ON DELETE CASCADE,
      "id" varchar PRIMARY KEY NOT NULL,
      "value" varchar NOT NULL
    );
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE IF EXISTS "sales_prospect_suppressions_emails" CASCADE;`);
  await db.execute(sql`DROP TABLE IF EXISTS "sales_prospect_suppressions_domains" CASCADE;`);
  await db.execute(sql`DROP TABLE IF EXISTS "sales_prospect_suppressions_company_names" CASCADE;`);
  await db.execute(sql`DROP TABLE IF EXISTS "sales_prospect_suppressions" CASCADE;`);
}