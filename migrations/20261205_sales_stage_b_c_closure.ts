/**
 * Sales Stage B/C closure — assignment history, service catalog, brand template registry.
 * Additive only. Apply locally or on staging after founder authorization.
 */
import { MigrateDownArgs, MigrateUpArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "sales_lead_assignment_events" (
      "id" serial PRIMARY KEY NOT NULL,
      "lead_id" integer NOT NULL REFERENCES "sales_leads"("id") ON DELETE CASCADE,
      "previous_assignee_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
      "new_assignee_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
      "change_source" varchar NOT NULL,
      "actor_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
      "recorded_at" timestamp(3) with time zone NOT NULL,
      "idempotency_key" varchar NOT NULL,
      "note" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
  `);

  await db.execute(sql`
    CREATE UNIQUE INDEX IF NOT EXISTS "sales_lead_assignment_events_idempotency_key_idx"
      ON "sales_lead_assignment_events" ("idempotency_key");
    CREATE INDEX IF NOT EXISTS "sales_lead_assignment_events_lead_id_idx"
      ON "sales_lead_assignment_events" ("lead_id");
    CREATE INDEX IF NOT EXISTS "sales_lead_assignment_events_recorded_at_idx"
      ON "sales_lead_assignment_events" ("recorded_at");
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "kxd_service_catalog_items" (
      "id" serial PRIMARY KEY NOT NULL,
      "sku" varchar NOT NULL,
      "title" varchar NOT NULL,
      "description" varchar,
      "category" varchar DEFAULT 'project' NOT NULL,
      "status" varchar DEFAULT 'draft' NOT NULL,
      "list_price_cents" numeric,
      "sort_order" numeric DEFAULT 100,
      "internal_notes" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
  `);

  await db.execute(sql`
    CREATE UNIQUE INDEX IF NOT EXISTS "kxd_service_catalog_items_sku_idx"
      ON "kxd_service_catalog_items" ("sku");
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "kxd_brand_document_templates" (
      "id" serial PRIMARY KEY NOT NULL,
      "template_key" varchar NOT NULL,
      "title" varchar NOT NULL,
      "brand_scope" varchar DEFAULT 'kxd' NOT NULL,
      "document_kind" varchar NOT NULL,
      "status" varchar DEFAULT 'draft' NOT NULL,
      "version" varchar DEFAULT '1' NOT NULL,
      "staff_document_template_id" integer,
      "contract_template_id" integer,
      "notes" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
  `);

  await db.execute(sql`
    CREATE UNIQUE INDEX IF NOT EXISTS "kxd_brand_document_templates_template_key_idx"
      ON "kxd_brand_document_templates" ("template_key");
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE IF EXISTS "kxd_brand_document_templates" CASCADE;`);
  await db.execute(sql`DROP TABLE IF EXISTS "kxd_service_catalog_items" CASCADE;`);
  await db.execute(sql`DROP TABLE IF EXISTS "sales_lead_assignment_events" CASCADE;`);
}