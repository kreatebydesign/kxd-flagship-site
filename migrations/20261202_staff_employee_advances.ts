/**
 * Employee advances (non-wage). Repayable to KXD; not payroll execution or automatic deductions.
 */
import { MigrateDownArgs, MigrateUpArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "staff_employee_advances" (
      "id" serial PRIMARY KEY NOT NULL,
      "staff_user_id" integer NOT NULL,
      "original_cents" integer NOT NULL,
      "outstanding_cents" integer NOT NULL,
      "issued_on" date NOT NULL,
      "purpose" varchar NOT NULL,
      "status" varchar NOT NULL DEFAULT 'outstanding',
      "external_reference" varchar NOT NULL,
      "owner_note" varchar,
      "recorded_by_user_id" integer NOT NULL,
      "audit_events" jsonb DEFAULT '[]'::jsonb NOT NULL,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      CONSTRAINT "staff_employee_advances_original_positive" CHECK ("original_cents" > 0),
      CONSTRAINT "staff_employee_advances_outstanding_valid"
        CHECK ("outstanding_cents" >= 0 AND "outstanding_cents" <= "original_cents")
    );
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "staff_employee_advance_repayments" (
      "id" serial PRIMARY KEY NOT NULL,
      "advance_id" integer NOT NULL,
      "amount_cents" integer NOT NULL,
      "repaid_at" timestamp(3) with time zone NOT NULL,
      "note" varchar,
      "recorded_by_user_id" integer NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      CONSTRAINT "staff_employee_advance_repayments_amount_positive" CHECK ("amount_cents" > 0)
    );
  `);

  await db.execute(sql`
    CREATE UNIQUE INDEX IF NOT EXISTS "staff_employee_advances_ref_active_idx"
      ON "staff_employee_advances" ("staff_user_id", "external_reference");
  `);

  await db.execute(sql`
    DO $$ BEGIN
      ALTER TABLE "staff_employee_advances"
        ADD CONSTRAINT "staff_employee_advances_staff_user_id_users_id_fk"
        FOREIGN KEY ("staff_user_id") REFERENCES "public"."users"("id")
        ON DELETE restrict ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);

  await db.execute(sql`
    DO $$ BEGIN
      ALTER TABLE "staff_employee_advances"
        ADD CONSTRAINT "staff_employee_advances_recorded_by_user_id_users_id_fk"
        FOREIGN KEY ("recorded_by_user_id") REFERENCES "public"."users"("id")
        ON DELETE no action ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);

  await db.execute(sql`
    DO $$ BEGIN
      ALTER TABLE "staff_employee_advance_repayments"
        ADD CONSTRAINT "staff_employee_advance_repayments_advance_id_fk"
        FOREIGN KEY ("advance_id") REFERENCES "public"."staff_employee_advances"("id")
        ON DELETE restrict ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);

  await db.execute(sql`
    DO $$ BEGIN
      ALTER TABLE "staff_employee_advance_repayments"
        ADD CONSTRAINT "staff_employee_advance_repayments_recorded_by_user_id_users_id_fk"
        FOREIGN KEY ("recorded_by_user_id") REFERENCES "public"."users"("id")
        ON DELETE no action ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE IF EXISTS "staff_employee_advance_repayments" CASCADE;`);
  await db.execute(sql`DROP TABLE IF EXISTS "staff_employee_advances" CASCADE;`);
}