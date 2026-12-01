import "server-only";

import { sql } from "@payloadcms/db-postgres";
import { getPayload } from "payload";
import config from "@payload-config";
import { getConnectPostgresExecutor } from "@/lib/connect/db";

export async function staffEmployeeAdvancesTableReady(): Promise<boolean> {
  const payload = await getPayload({ config });
  const db = getConnectPostgresExecutor(payload);
  if (!db) return false;
  const result = await db.execute(
    sql`
      SELECT 1 FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = 'staff_employee_advances'
      LIMIT 1
    `,
  );
  return Boolean((result as { rows?: unknown[] }).rows?.[0]);
}