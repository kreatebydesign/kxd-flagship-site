/**
 * Partial wage allocations — multiple settlement lines per shift/historical row;
 * rounding true-ups; declared payment total may exceed allocated wages pending founder resolution.
 */
import { MigrateDownArgs, MigrateUpArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX IF EXISTS "staff_wage_payment_alloc_shift_active";
  `);
  await db.execute(sql`
    DROP INDEX IF EXISTS "staff_wage_payment_alloc_hist_active";
  `);

  await db.execute(sql`
    ALTER TABLE "staff_wage_payment_allocations"
      DROP CONSTRAINT IF EXISTS "staff_wage_payment_allocations_source_check";
  `);

  await db.execute(sql`
    ALTER TABLE "staff_wage_payment_allocations"
      ADD CONSTRAINT "staff_wage_payment_allocations_source_check"
      CHECK (
        (
          "source_kind" = 'time_shift'
          AND "shift_id" IS NOT NULL
          AND "historical_entry_id" IS NULL
        )
        OR (
          "source_kind" = 'historical_entry'
          AND "historical_entry_id" IS NOT NULL
          AND "shift_id" IS NULL
        )
        OR (
          "source_kind" = 'rounding_true_up'
          AND "shift_id" IS NULL
          AND "historical_entry_id" IS NULL
        )
      );
  `);

  await db.execute(sql`
    ALTER TABLE "staff_wage_payments"
      ADD COLUMN IF NOT EXISTS "allocated_cents" integer;
  `);

  await db.execute(sql`
    ALTER TABLE "staff_wage_payments"
      ADD COLUMN IF NOT EXISTS "unresolved_excess_cents" integer NOT NULL DEFAULT 0;
  `);

  await db.execute(sql`
    UPDATE "staff_wage_payments"
    SET allocated_cents = total_cents
    WHERE allocated_cents IS NULL AND status <> 'voided';
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "staff_wage_payments"
      DROP COLUMN IF EXISTS "unresolved_excess_cents";
  `);
  await db.execute(sql`
    ALTER TABLE "staff_wage_payments"
      DROP COLUMN IF EXISTS "allocated_cents";
  `);

  await db.execute(sql`
    ALTER TABLE "staff_wage_payment_allocations"
      DROP CONSTRAINT IF EXISTS "staff_wage_payment_allocations_source_check";
  `);

  await db.execute(sql`
    ALTER TABLE "staff_wage_payment_allocations"
      ADD CONSTRAINT "staff_wage_payment_allocations_source_check"
      CHECK (
        ("source_kind" = 'time_shift' AND "shift_id" IS NOT NULL AND "historical_entry_id" IS NULL)
        OR ("source_kind" = 'historical_entry' AND "historical_entry_id" IS NOT NULL AND "shift_id" IS NULL)
      );
  `);

  await db.execute(sql`
    CREATE UNIQUE INDEX IF NOT EXISTS "staff_wage_payment_alloc_shift_active"
      ON "staff_wage_payment_allocations" ("shift_id")
      WHERE "status" = 'active' AND "shift_id" IS NOT NULL;
  `);

  await db.execute(sql`
    CREATE UNIQUE INDEX IF NOT EXISTS "staff_wage_payment_alloc_hist_active"
      ON "staff_wage_payment_allocations" ("historical_entry_id")
      WHERE "status" = 'active' AND "historical_entry_id" IS NOT NULL;
  `);
}