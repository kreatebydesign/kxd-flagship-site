import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";
import {
  emptyLifecyclePackage,
  normalizeLifecyclePackage,
} from "@/lib/proposal-lifecycle/package";
import type { ContractLifecyclePackage } from "@/lib/proposal-lifecycle/types";
import { resolveClientFacingAgreementBody } from "@/lib/proposal-lifecycle/resolve-client-facing-agreement-body";
import { parseStrategicMasterAgreementPackage, isStrategicMasterAgreementSource } from "./parse-package";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDoc = Record<string, any>;

export type LoadedStrategicMasterAgreement = {
  contractId: number;
  clientId: number;
  executiveNotes: string | null;
  pkg: NonNullable<ReturnType<typeof parseStrategicMasterAgreementPackage>>;
  clientFacingBody: string;
  contractStatus: string;
  lifecycle: ContractLifecyclePackage;
};

export async function loadStrategicMasterAgreementById(
  contractId: number,
  expectedClientId?: number,
): Promise<LoadedStrategicMasterAgreement | null> {
  const payload = await getPayload({ config });
  let contract: AnyDoc;
  try {
    contract = (await payload.findByID({
      collection: "contracts" as never,
      id: contractId,
      depth: 0,
      overrideAccess: true,
    })) as AnyDoc;
  } catch {
    return null;
  }

  if (!isStrategicMasterAgreementSource(contract.agreementSource)) return null;

  const clientId =
    typeof contract.client === "object" && contract.client?.id != null
      ? Number(contract.client.id)
      : Number(contract.client);
  if (!Number.isFinite(clientId)) return null;
  if (expectedClientId != null && clientId !== expectedClientId) return null;

  const pkg = parseStrategicMasterAgreementPackage(contract.legalProvisions);
  if (!pkg) return null;

  const lifecycle = normalizeLifecyclePackage(
    contract.lifecyclePackage ?? emptyLifecyclePackage(),
  );
  const clientFacingBody = resolveClientFacingAgreementBody(
    {
      body: contract.body,
      agreementSource: contract.agreementSource,
      legalProvisions: contract.legalProvisions,
      directAgreementTerms: contract.directAgreementTerms,
    },
    lifecycle,
  );

  return {
    contractId,
    clientId,
    executiveNotes: contract.executiveNotes ? String(contract.executiveNotes) : null,
    pkg,
    clientFacingBody,
    contractStatus: String(contract.status ?? "draft"),
    lifecycle,
  };
}

export async function loadPortalStrategicMasterAgreement(
  clientId: number,
): Promise<LoadedStrategicMasterAgreement | null> {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "contracts" as never,
    where: {
      and: [
        { client: { equals: clientId } },
        { agreementSource: { equals: "strategic-master-agreement" } },
      ],
    },
    sort: "-updatedAt",
    limit: 5,
    depth: 0,
    overrideAccess: true,
  });

  for (const doc of result.docs as AnyDoc[]) {
    const pkg = parseStrategicMasterAgreementPackage(doc.legalProvisions);
    if (!pkg?.portalReviewEnabled) continue;
    const loaded = await loadStrategicMasterAgreementById(Number(doc.id), clientId);
    if (loaded) return loaded;
  }
  return null;
}