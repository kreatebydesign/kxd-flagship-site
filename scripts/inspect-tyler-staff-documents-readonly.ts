/**
 * Read-only Tyler staff document inspection (production).
 *
 * Usage (founder-authorized):
 *   KXD_CONFIRM_PRODUCTION_READ=1 DATABASE_URI=… npx tsx scripts/inspect-tyler-staff-documents-readonly.ts
 *
 * Does not mutate records. Does not print secrets.
 */
import { getPayload } from "payload";
import config from "@payload-config";

const TYLER_EMAIL_HINT = process.env.KXD_TYLER_EMAIL?.trim() || "tyler";

async function main(): Promise<void> {
  if (process.env.KXD_CONFIRM_PRODUCTION_READ?.trim() !== "1") {
    console.error("Refusing production read without KXD_CONFIRM_PRODUCTION_READ=1.");
    process.exit(2);
  }

  const payload = await getPayload({ config });

  const users = await payload.find({
    collection: "users",
    where: { email: { contains: TYLER_EMAIL_HINT } },
    limit: 5,
    depth: 0,
    overrideAccess: true,
  });

  if (!users.docs.length) {
    console.log("No users matched email hint:", TYLER_EMAIL_HINT);
    process.exit(1);
  }

  for (const user of users.docs) {
    const userId = Number(user.id);
    console.log("\n--- Staff user ---");
    console.log("id:", userId);
    console.log("email:", user.email);
    console.log("staffRole:", (user as { staffRole?: string }).staffRole);

    const docs = await payload.find({
      collection: "staff-documents",
      where: { staffUser: { equals: userId } },
      limit: 50,
      depth: 0,
      overrideAccess: true,
    });

    console.log("assigned documents:", docs.totalDocs);
    for (const doc of docs.docs) {
      const d = doc as unknown as {
        id: number;
        title?: string;
        status?: string;
        kind?: string;
        signingMode?: string;
        staffSignedAt?: string;
        operatorSignedAt?: string;
        templateVersion?: string;
      };
      console.log({
        id: d.id,
        title: d.title,
        status: d.status,
        kind: d.kind,
        signingMode: d.signingMode,
        staffSignedAt: d.staffSignedAt ?? null,
        operatorSignedAt: d.operatorSignedAt ?? null,
        templateVersion: d.templateVersion ?? null,
      });
    }
  }

  if (typeof payload.destroy === "function") {
    await payload.destroy();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});