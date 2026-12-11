/**
 * Local QA — fictional strategic agreement for signing flow tests (not Primal).
 *   KXD_SERVER_ONLY_SHIM=1 npx tsx --import ./scripts/shims/register-server-only.mjs scripts/seed-strategic-agreement-signing-fixture.ts
 */

import { getPayload } from "payload";
import config from "@payload-config";
import { composeStrategicMasterAgreementBody } from "../lib/strategic-master-agreement/compose-body";
import { emptyLifecyclePackage } from "@/lib/proposal-lifecycle/package";
import { resolveStrategicMasterAgreementClientFacingBody } from "../lib/strategic-master-agreement/resolve-client-facing";
import { buildStrategicSigningFixturePackage } from "../lib/strategic-master-agreement/signing/fixture-package";
import { STRATEGIC_MASTER_AGREEMENT_SOURCE } from "../lib/strategic-master-agreement/types";

export async function seedStrategicAgreementSigningFixture() {
  const payload = await getPayload({ config });
  const slug = "qa-strategic-signing-client";
  let client = await payload.find({
    collection: "clients" as never,
    where: { slug: { equals: slug } },
    limit: 1,
    overrideAccess: true,
  });
  let clientId = (client.docs[0] as { id?: number } | undefined)?.id;
  if (!clientId) {
    const created = (await payload.create({
      collection: "clients" as never,
      data: {
        name: "Northline Performance Group (QA)",
        slug,
        status: "active",
      } as never,
      overrideAccess: true,
    })) as { id: number };
    clientId = created.id;
    console.log(`Created QA client id=${clientId}`);
  } else {
    console.log(`QA client id=${clientId}`);
  }

  const pkg = buildStrategicSigningFixturePackage();
  const body = composeStrategicMasterAgreementBody(pkg);
  const clientFacing = resolveStrategicMasterAgreementClientFacingBody({
    body,
    legalProvisions: { strategicMasterAgreement: pkg },
  });

  const existing = await payload.find({
    collection: "contracts" as never,
    where: {
      and: [
        { client: { equals: clientId } },
        { agreementSource: { equals: STRATEGIC_MASTER_AGREEMENT_SOURCE } },
      ],
    },
    limit: 10,
    overrideAccess: true,
  });

  const match = (existing.docs as Array<{ id: number; legalProvisions?: unknown }>).find(
    (d) =>
      (d.legalProvisions as { strategicMasterAgreement?: { seedKey?: string } })?.strategicMasterAgreement
        ?.seedKey === pkg.seedKey,
  );

  const data = {
    client: clientId,
    title: pkg.title,
    agreementSource: STRATEGIC_MASTER_AGREEMENT_SOURCE,
    status: "approved-for-signature",
    body,
    legalProvisions: { strategicMasterAgreement: pkg },
    lifecyclePackage: { ...emptyLifecyclePackage(), strategicExecution: null },
    signedAt: null,
    executiveNotes: "QA signing fixture — internal only.",
  };

  let contractId: number;
  if (match) {
    await payload.update({
      collection: "contracts" as never,
      id: match.id,
      data: data as never,
      overrideAccess: true,
    });
    contractId = match.id;
    console.log(`Updated QA contract id=${contractId}`);
  } else {
    const created = (await payload.create({
      collection: "contracts" as never,
      data: data as never,
      overrideAccess: true,
    })) as { id: number };
    contractId = created.id;
    console.log(`Created QA contract id=${contractId}`);
  }

  console.log(
    `\nQA review URL: http://localhost:3000/admin/operations/client-command/${clientId}/commercial/strategic-agreement/${contractId}\n`,
  );
}

const isDirectRun = process.argv[1]?.includes("seed-strategic-agreement-signing-fixture");
if (isDirectRun) {
  seedStrategicAgreementSigningFixture().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}