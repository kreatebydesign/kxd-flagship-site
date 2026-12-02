/**
 * Off-platform cash disbursements separate from wage allocations (no double-count on earned wages).
 */
import { MigrateDownArgs, MigrateUpArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "staff_cash_disbursements" (
      "id" serial PRIMARY KEY NOT NULL,
      "staff_user_id" integer NOT NULL,
      "amount_cents" integer NOT NULL,
      "disbursement_kind" varchar NOT NULL,
      "label" varchar NOT NULL,
      "cash_sent_on" date NOT NULL,
      "official_payroll_date" date,
      "pay_period_id" integer,
      "external_reference" varchar NOT NULL,
      "purpose_note" varchar NOT NULL,
      "recorded_by_user_id" integer NOT NULL,
      "status" varchar NOT NULL DEFAULT 'recorded',
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      CONSTRAINT "staff_cash_disbursements_amount_positive" CHECK ("amount_cents" > 0)
    );
  `);

  await db.execute(sql`
    CREATE UNIQUE INDEX IF NOT EXISTS "staff_cash_disbursements_ref_active_idx"
      ON "staff_cash_disbursements" ("staff_user_id", "external_reference");
  `);

  await db.execute(sql`
    DO $$ BEGIN
      ALTER TABLE "staff_cash_disbursements"
        ADD CONSTRAINT "staff_cash_disbursements_staff_user_id_users_id_fk"
        FOREIGN KEY ("staff_user_id") REFERENCES "public"."users"("id")
        ON DELETE restrict ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);

  await db.execute(sql`
    DO $$ BEGIN
      ALTER TABLE "staff_cash_disbursements"
        ADD CONSTRAINT "staff_cash_disbursements_recorded_by_user_id_users_id_fk"
        FOREIGN KEY ("recorded_by_user_id") REFERENCES "public"."users"("id")
        ON DELETE no action ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE IF EXISTS "staff_cash_disbursements" CASCADE;`);
}