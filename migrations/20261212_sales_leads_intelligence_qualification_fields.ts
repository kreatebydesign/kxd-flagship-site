/**
 * Sales Intelligence S1 — qualification and pipeline fields on canonical sales_leads.
 *
 * Aligns Postgres with payload/collections/SalesLeads.ts (integrated release scope).
 * Additive, idempotent, data-preserving. No payroll scope.
 */
import { MigrateDownArgs, MigrateUpArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DO $$ BEGIN
      ALTER TYPE "public"."enum_sales_leads_status" ADD VALUE IF NOT EXISTS 'qualified';
      ALTER TYPE "public"."enum_sales_leads_status" ADD VALUE IF NOT EXISTS 'meeting-scheduled';
      ALTER TYPE "public"."enum_sales_leads_status" ADD VALUE IF NOT EXISTS 'follow-up';
    EXCEPTION
      WHEN duplicate_object THEN NULL;
    END $$;
  `);

  await db.execute(sql`
    DO $$ BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_type WHERE typname = 'enum_sales_leads_internal_priority'
      ) THEN
        CREATE TYPE "public"."enum_sales_leads_internal_priority" AS ENUM(
          'standard',
          'elevated',
          'founder-review'
        );
      END IF;
    END $$;
  `);

  await db.execute(sql`
    DO $$ BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_type WHERE typname = 'enum_sales_leads_founder_meeting_state'
      ) THEN
        CREATE TYPE "public"."enum_sales_leads_founder_meeting_state" AS ENUM(
          'not-scheduled',
          'requested',
          'scheduled',
          'completed'
        );
      END IF;
    END $$;
  `);

  await db.execute(sql`
    DO $$ BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_type WHERE typname = 'enum_sales_leads_proposal_readiness'
      ) THEN
        CREATE TYPE "public"."enum_sales_leads_proposal_readiness" AS ENUM(
          'not-ready',
          'discovery-incomplete',
          'ready-draft',
          'ready-founder',
          'sent'
        );
      END IF;
    END $$;
  `);

  await db.execute(sql`
    ALTER TABLE "sales_leads"
      ADD COLUMN IF NOT EXISTS "location" varchar,
      ADD COLUMN IF NOT EXISTS "internal_priority"
        "public"."enum_sales_leads_internal_priority" DEFAULT 'standard',
      ADD COLUMN IF NOT EXISTS "founder_meeting_state"
        "public"."enum_sales_leads_founder_meeting_state" DEFAULT 'not-scheduled',
      ADD COLUMN IF NOT EXISTS "proposal_readiness"
        "public"."enum_sales_leads_proposal_readiness" DEFAULT 'not-ready';
  `);

  await db.execute(sql`
    UPDATE "sales_leads"
    SET
      "internal_priority" = COALESCE("internal_priority", 'standard'::"public"."enum_sales_leads_internal_priority"),
      "founder_meeting_state" = COALESCE(
        "founder_meeting_state",
        'not-scheduled'::"public"."enum_sales_leads_founder_meeting_state"
      ),
      "proposal_readiness" = COALESCE(
        "proposal_readiness",
        'not-ready'::"public"."enum_sales_leads_proposal_readiness"
      )
    WHERE
      "internal_priority" IS NULL
      OR "founder_meeting_state" IS NULL
      OR "proposal_readiness" IS NULL;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "sales_leads"
      DROP COLUMN IF EXISTS "proposal_readiness",
      DROP COLUMN IF EXISTS "founder_meeting_state",
      DROP COLUMN IF EXISTS "internal_priority",
      DROP COLUMN IF EXISTS "location";
  `);

  await db.execute(sql`DROP TYPE IF EXISTS "public"."enum_sales_leads_proposal_readiness";`);
  await db.execute(sql`DROP TYPE IF EXISTS "public"."enum_sales_leads_founder_meeting_state";`);
  await db.execute(sql`DROP TYPE IF EXISTS "public"."enum_sales_leads_internal_priority";`);
  /* enum_sales_leads_status value additions are not removed on down (Postgres limitation). */
}