/**
 * Sales Intelligence — meeting bookings, achievement ledger, radar review queue.
 * Additive only. Apply with migrate:local or production after founder authorization.
 */
import { MigrateDownArgs, MigrateUpArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "sales_meeting_bookings" (
      "id" serial PRIMARY KEY NOT NULL,
      "status" varchar DEFAULT 'requested' NOT NULL,
      "provider_mode" varchar DEFAULT 'simulated' NOT NULL,
      "idempotency_key" varchar NOT NULL,
      "lead_id" integer NOT NULL REFERENCES "sales_leads"("id") ON DELETE CASCADE,
      "requested_by_staff_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
      "organization_id" numeric,
      "prospect_email" varchar NOT NULL,
      "prospect_name" varchar NOT NULL,
      "company_name" varchar NOT NULL,
      "meeting_type" varchar DEFAULT 'discovery',
      "duration_minutes" numeric DEFAULT 30 NOT NULL,
      "slot_start" timestamp(3) with time zone NOT NULL,
      "slot_end" timestamp(3) with time zone NOT NULL,
      "timezone" varchar DEFAULT 'America/Los_Angeles',
      "buffer_minutes_before" numeric DEFAULT 15,
      "buffer_minutes_after" numeric DEFAULT 15,
      "notes" varchar,
      "google_calendar_event_id" varchar,
      "meet_link" varchar,
      "provider_error_code" varchar,
      "provider_error_message" varchar,
      "previous_booking_id" integer,
      "staff_visible_summary" varchar NOT NULL,
      "attended_at" timestamp(3) with time zone,
      "cancelled_at" timestamp(3) with time zone,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
  `);

  await db.execute(sql`
    CREATE UNIQUE INDEX IF NOT EXISTS "sales_meeting_bookings_idempotency_key_idx"
      ON "sales_meeting_bookings" ("idempotency_key");
    CREATE INDEX IF NOT EXISTS "sales_meeting_bookings_slot_start_idx"
      ON "sales_meeting_bookings" ("slot_start");
    CREATE INDEX IF NOT EXISTS "sales_meeting_bookings_status_idx"
      ON "sales_meeting_bookings" ("status");
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "sales_achievement_events" (
      "id" serial PRIMARY KEY NOT NULL,
      "event_kind" varchar NOT NULL,
      "points" numeric NOT NULL,
      "staff_user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
      "source_event_key" varchar NOT NULL,
      "source_type" varchar NOT NULL,
      "source_booking_id" integer REFERENCES "sales_meeting_bookings"("id") ON DELETE SET NULL,
      "source_lead_id" integer REFERENCES "sales_leads"("id") ON DELETE SET NULL,
      "status" varchar DEFAULT 'active' NOT NULL,
      "reversed_by_event_id" integer,
      "awarded_at" timestamp(3) with time zone NOT NULL,
      "week_key" varchar,
      "month_key" varchar,
      "audit_note" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
  `);

  await db.execute(sql`
    CREATE UNIQUE INDEX IF NOT EXISTS "sales_achievement_events_source_event_key_idx"
      ON "sales_achievement_events" ("source_event_key");
    CREATE INDEX IF NOT EXISTS "sales_achievement_events_staff_user_idx"
      ON "sales_achievement_events" ("staff_user_id");
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "sales_radar_reviews" (
      "id" serial PRIMARY KEY NOT NULL,
      "organization_id" numeric NOT NULL,
      "stage" varchar DEFAULT 'review-queue' NOT NULL,
      "intent_class" varchar,
      "business_name" varchar NOT NULL,
      "business_identity_verified" boolean DEFAULT false,
      "contact_verification_status" varchar DEFAULT 'unverified',
      "evidence_summary" varchar,
      "evidence_confidence" varchar,
      "buying_signals" varchar,
      "service_fit" varchar,
      "priority" varchar DEFAULT 'normal',
      "qualification_rationale" varchar,
      "duplicate_of_id" integer,
      "rejection_reason" varchar,
      "assigned_staff_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
      "research_lead_id" integer REFERENCES "research_leads"("id") ON DELETE SET NULL,
      "sales_lead_id" integer REFERENCES "sales_leads"("id") ON DELETE SET NULL,
      "source_captured_at" timestamp(3) with time zone,
      "provider_execution_status" varchar DEFAULT 'idle',
      "research_cost_cents" numeric DEFAULT 0,
      "created_by_staff_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
  `);

  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "sales_radar_reviews_stage_idx"
      ON "sales_radar_reviews" ("stage");
    CREATE INDEX IF NOT EXISTS "sales_radar_reviews_intent_class_idx"
      ON "sales_radar_reviews" ("intent_class");
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE IF EXISTS "sales_radar_reviews" CASCADE;`);
  await db.execute(sql`DROP TABLE IF EXISTS "sales_achievement_events" CASCADE;`);
  await db.execute(sql`DROP TABLE IF EXISTS "sales_meeting_bookings" CASCADE;`);
}