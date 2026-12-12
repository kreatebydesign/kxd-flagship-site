import { getPayload } from "payload";
import config from "@payload-config";
import { appendAudit, emptyLifecyclePackage } from "@/lib/proposal-lifecycle/package";
import { composeStrategicMasterAgreementBody } from "./compose-body";
import { computeStrategicAgreementDocumentHash } from "./document-hash";
import { resolveStrategicMasterAgreementClientFacingBody } from "./resolve-client-facing";
import { PRIMAL_STRATEGIC_AGREEMENT_SEED_KEY, PRIMAL_STRATEGIC_AGREEMENT_TITLE } from "./primal-v4-draft";
import {
  buildPrimalStrategicAgreementV5Package,
  PRIMAL_STRATEGIC_AGREEMENT_V5_SEED_KEY,
} from "./primal-v5/primal-v5-draft";
import { formatPrimalV5FounderExecutiveNotes } from "./primal-v5/founder-assessments";
import { STRATEGIC_MASTER_AGREEMENT_SOURCE } from "./types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDoc = Record<string, any>;

export type PrimalStrategicAgreementSeedResult = {
  clientId: number;
  contractId: number;
  created: boolean;
  reviewPath: string;
  adminAgreementPath: string;
  agreementVersion: string;
  documentHash: string;
};

async function findClientBySlug(slug: string): Promise<AnyDoc | null> {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "clients" as never,
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  return (result.docs[0] as AnyDoc | undefined) ?? null;
}

async function findExistingSeedContract(clientId: number): Promise<AnyDoc | null> {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "contracts" as never,
    where: {
      and: [
        { client: { equals: clientId } },
        { agreementSource: { equals: STRATEGIC_MASTER_AGREEMENT_SOURCE } },
      ],
    },
    limit: 20,
    depth: 0,
    overrideAccess: true,
  });
  for (const doc of result.docs as AnyDoc[]) {
    const legal = doc.legalProvisions as { strategicMasterAgreement?: { seedKey?: string } } | null;
    const key = legal?.strategicMasterAgreement?.seedKey;
    if (
      key === PRIMAL_STRATEGIC_AGREEMENT_SEED_KEY ||
      key === PRIMAL_STRATEGIC_AGREEMENT_V5_SEED_KEY ||
      key === "primal-motorsports-master-strategic-v3"
    ) {
      return doc;
    }
  }
  return null;
}

async function upsertExecutiveProfile(clientId: number, clientName: string): Promise<void> {
  const payload = await getPayload({ config });
  const existing = await payload.find({
    collection: "executive-client-profiles" as never,
    where: { client: { equals: clientId } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const estimatedAnnualValue = 24_000;

  if (existing.docs[0]) {
    const profile = existing.docs[0] as AnyDoc;
    await payload.update({
      collection: "executive-client-profiles" as never,
      id: profile.id,
      data: {
        internalPriority: "critical",
        estimatedAnnualValue,
        relationshipStatus: "active",
        clientTier: "A",
      } as never,
      overrideAccess: true,
    });
    return;
  }

  await payload.create({
    collection: "executive-client-profiles" as never,
    data: {
      client: clientId,
      profileTitle: clientName,
      internalPriority: "critical",
      estimatedAnnualValue,
      relationshipStatus: "active",
      clientTier: "A",
    } as never,
    overrideAccess: true,
  });
}

export async function upsertPrimalStrategicAgreementDraft(): Promise<PrimalStrategicAgreementSeedResult> {
  const pkg = buildPrimalStrategicAgreementV5Package();
  const body = composeStrategicMasterAgreementBody(pkg);
  const founderNotes = formatPrimalV5FounderExecutiveNotes();
  const clientFacingPreview = resolveStrategicMasterAgreementClientFacingBody({
    body,
    legalProvisions: { strategicMasterAgreement: pkg },
  });
  const documentHash = computeStrategicAgreementDocumentHash({
    agreementVersion: pkg.agreementVersion,
    clientFacingBody: clientFacingPreview,
  });

  const client = await findClientBySlug(pkg.clientSlug);
  if (!client?.id) {
    throw new Error(
      `Client not found for slug "${pkg.clientSlug}". Seed Primal client locally before running this script.`,
    );
  }
  const clientId = Number(client.id);
  const clientName = String(client.name ?? pkg.clientDisplayName);

  const payload = await getPayload({ config });
  const existing = await findExistingSeedContract(clientId);

  let contractId: number;
  let created = false;

  if (existing?.id) {
    contractId = Number(existing.id);
    let lifecycle = emptyLifecyclePackage();
    if (existing.lifecyclePackage && typeof existing.lifecyclePackage === "object") {
      lifecycle = {
        ...(existing.lifecyclePackage as ReturnType<typeof emptyLifecyclePackage>),
        commercialSource: STRATEGIC_MASTER_AGREEMENT_SOURCE,
        commercialStatus: "draft",
      };
    } else {
      lifecycle = {
        ...lifecycle,
        commercialSource: STRATEGIC_MASTER_AGREEMENT_SOURCE,
        commercialStatus: "draft",
      };
    }
    lifecycle = appendAudit(lifecycle, {
      actor: "system",
      action: "strategic-master-agreement.draft-refreshed",
      toStatus: "draft",
      reason: `Primal v${pkg.agreementVersion} draft package refreshed (hash ${documentHash.slice(0, 12)})`,
    });

    await payload.update({
      collection: "contracts" as never,
      id: contractId,
      data: {
        title: PRIMAL_STRATEGIC_AGREEMENT_TITLE,
        publicTitle: PRIMAL_STRATEGIC_AGREEMENT_TITLE,
        status: "internal-review",
        contractType: "custom",
        agreementSource: STRATEGIC_MASTER_AGREEMENT_SOURCE,
        body,
        terms: `Version ${pkg.agreementVersion}. ${pkg.reviewStatusLabel}.`,
        projectAmount: pkg.commercial.annualStrategicServicesUsd,
        startDate: `${pkg.commercial.proposedEffectiveDate}T12:00:00.000Z`,
        serviceEndDate: `${pkg.commercial.termEndDate}T12:00:00.000Z`,
        executiveNotes: founderNotes,
        legalProvisions: {
          strategicMasterAgreement: {
            ...pkg,
            documentHashPreview: documentHash,
          },
        },
        lifecyclePackage: lifecycle,
      } as never,
      overrideAccess: true,
    });
  } else {
    let lifecycle = emptyLifecyclePackage();
    lifecycle = {
      ...lifecycle,
      commercialSource: STRATEGIC_MASTER_AGREEMENT_SOURCE,
      commercialStatus: "draft",
    };
    lifecycle = appendAudit(lifecycle, {
      actor: "system",
      action: "strategic-master-agreement.created",
      toStatus: "draft",
      reason: `Primal v${pkg.agreementVersion} strategic master agreement draft`,
    });

    const createdDoc = (await payload.create({
      collection: "contracts" as never,
      data: {
        client: clientId,
        title: PRIMAL_STRATEGIC_AGREEMENT_TITLE,
        publicTitle: PRIMAL_STRATEGIC_AGREEMENT_TITLE,
        status: "internal-review",
        contractType: "custom",
        agreementSource: STRATEGIC_MASTER_AGREEMENT_SOURCE,
        body,
        terms: `Version ${pkg.agreementVersion}. ${pkg.reviewStatusLabel}.`,
        projectAmount: pkg.commercial.annualStrategicServicesUsd,
        startDate: `${pkg.commercial.proposedEffectiveDate}T12:00:00.000Z`,
        executiveNotes: founderNotes,
        serviceEndDate: `${pkg.commercial.termEndDate}T12:00:00.000Z`,
        legalProvisions: {
          strategicMasterAgreement: {
            ...pkg,
            documentHashPreview: documentHash,
          },
        },
        lifecyclePackage: lifecycle,
      } as never,
      overrideAccess: true,
    })) as AnyDoc;
    contractId = Number(createdDoc.id);
    created = true;
  }

  await upsertExecutiveProfile(clientId, clientName);

  const reviewPath = `/admin/operations/client-command/${clientId}/commercial/strategic-agreement/${contractId}`;
  const adminAgreementPath = `/admin/operations/client-command/${clientId}/commercial/agreements/${contractId}`;

  return {
    clientId,
    contractId,
    created,
    reviewPath,
    adminAgreementPath,
    agreementVersion: pkg.agreementVersion,
    documentHash,
  };
}