/**
 * Removes operational certification leads from the isolated visual-review SQLite DB.
 * Safe only when KXD_SALES_DEV_ISOLATED=1 and PAYLOAD_SQLITE_PATH points at visual review.
 */
import { getPayload } from "payload";
import config from "../payload.config.ts";
import { assertSalesIntelligenceIsolatedDatabase } from "../lib/sales-intelligence/dev/isolated-env.ts";
import { formatDbTarget, resolveDbTarget } from "./lib/payload-db-target.ts";

const CERT_PREFIX = "Certification Co";
const CERT_EMAIL_PREFIX = "cert+";

async function main(): Promise<void> {
  const target = resolveDbTarget();
  console.log(formatDbTarget(target));
  assertSalesIntelligenceIsolatedDatabase();
  if (target.kind !== "sqlite") {
    throw new Error("Refusing cleanup: expected SQLite visual-review database.");
  }

  const payload = await getPayload({ config });

  const leads = await payload.find({
    collection: "sales-leads",
    where: {
      or: [
        { companyName: { contains: CERT_PREFIX } },
        { email: { contains: CERT_EMAIL_PREFIX } },
      ],
    },
    limit: 500,
    depth: 0,
    overrideAccess: true,
  });

  let removed = 0;
  for (const lead of leads.docs) {
    const id = Number(lead.id);
    const activities = await payload.find({
      collection: "sales-activities",
      where: { lead: { equals: id } },
      limit: 200,
      depth: 0,
      overrideAccess: true,
    });
    for (const act of activities.docs) {
      await payload.delete({
        collection: "sales-activities",
        id: act.id,
        overrideAccess: true,
      });
    }

    const bookings = await payload.find({
      collection: "sales-meeting-bookings",
      where: { lead: { equals: id } },
      limit: 50,
      depth: 0,
      overrideAccess: true,
    });
    for (const b of bookings.docs) {
      await payload.delete({
        collection: "sales-meeting-bookings",
        id: b.id,
        overrideAccess: true,
      });
    }

    await payload.delete({
      collection: "sales-leads",
      id,
      overrideAccess: true,
    });
    removed += 1;
    console.log(`Removed certification fixture lead ${id}: ${String(lead.companyName)}`);
  }

  console.log(`\nCleanup complete. Removed ${removed} certification fixture lead(s).`);
  if (removed === 0) console.log("No certification fixtures matched.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});