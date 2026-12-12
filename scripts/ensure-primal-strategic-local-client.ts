/**
 * Local dev only — ensures Primal Motorsports exists in the active Payload database.
 * Does not touch production Neon. Safe to run repeatedly.
 *
 *   KXD_SERVER_ONLY_SHIM=1 npx tsx --import ./scripts/shims/register-server-only.mjs scripts/ensure-primal-strategic-local-client.ts
 */

import { getPayload } from "payload";
import config from "@payload-config";

const PRIMAL = {
  name: "Primal Motorsports",
  slug: "primal-motorsports",
  status: "active" as const,
  companyWebsite: "https://primalmotorsports.com",
  brandTier: "flagship" as const,
  monthlyRetainerAmount: 1200,
  relationshipStatus: "healthy" as const,
};

async function main() {
  const payload = await getPayload({ config });
  const existing = await payload.find({
    collection: "clients" as never,
    where: { slug: { equals: PRIMAL.slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });

  if (existing.docs[0]) {
    const id = Number((existing.docs[0] as { id: number }).id);
    console.log(`Primal client present — id=${id}`);
    return;
  }

  const created = (await payload.create({
    collection: "clients" as never,
    data: PRIMAL as never,
    overrideAccess: true,
  })) as { id: number };

  console.log(`Created Primal Motorsports client — id=${created.id}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});