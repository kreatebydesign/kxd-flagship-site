/**
 * Local QA — Primal v5 multi-entity signing (fictional client; not Primal contract id 1).
 *   KXD_SERVER_ONLY_SHIM=1 npx tsx --import ./scripts/shims/register-server-only.mjs scripts/seed-primal-multi-signing-fixture.ts
 */

import { getPayload } from "payload";
import config from "@payload-config";
import { emptyLifecyclePackage } from "@/lib/proposal-lifecycle/package";
import { resolveStrategicMasterAgreementClientFacingBody } from "../lib/strategic-master-agreement/resolve-client-facing";
import {
  buildPrimalMultiSigningQaPackage,
  composePrimalMultiSigningQaContractBody,
} from "../lib/strategic-master-agreement/signing/fixture-package";
import { STRATEGIC_MASTER_AGREEMENT_SOURCE } from "../lib/strategic-master-agreement/types";

const FIXTURE_SEED = "qa-primal-multi-signing-fixture-v1";

export async function seedPrimalMultiSigningFixture() {
  const payload = await getPayload({ config });
  const slug = "qa-primal-multi-signing-client";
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
      data: { name: "Primal QA Multi-Entity (fixture)", slug, status: "active" } as never,
      overrideAccess: true,
    })) as { id: number };
    clientId = created.id;
    console.log(`Created QA client id=${clientId}`);
  } else {
    console.log(`QA multi-entity client id=${clientId}`);
  }

  const pkg = buildPrimalMultiSigningQaPackage();
  const body = composePrimalMultiSigningQaContractBody();
  const clientFacing = resolveStrategicMasterAgreementClientFacingBody({
    body,
    legalProvisions: { strategicMasterAgreement: pkg },
  });
  void clientFacing;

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
      (d.legalProvisions as { strategicMasterAgreement?: { seedKey?: string } })
        ?.strategicMasterAgreement?.seedKey === FIXTURE_SEED,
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
    signingTokenHash: null,
    executiveNotes: "QA Primal multi-entity signing fixture — internal only.",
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
    console.log(`Updated QA multi-entity contract id=${contractId}`);
  } else {
    const created = (await payload.create({
      collection: "contracts" as never,
      data: data as never,
      overrideAccess: true,
    })) as { id: number };
    contractId = created.id;
    console.log(`Created QA multi-entity contract id=${contractId}`);
  }

  console.log(
    `\nQA URL: http://localhost:3000/admin/operations/client-command/${clientId}/commercial/strategic-agreement/${contractId}\n`,
  );
}

const isDirectRun = process.argv[1]?.includes("seed-primal-multi-signing-fixture");
if (isDirectRun) {
  seedPrimalMultiSigningFixture().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}