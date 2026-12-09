import { getPayload } from "payload";
import config from "@payload-config";
import { appendAudit, normalizeLifecyclePackage } from "@/lib/proposal-lifecycle/package";
import { parseStrategicMasterAgreementPackage } from "../parse-package";
import type { StrategicMasterAgreementPackage } from "../types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDoc = Record<string, any>;

async function loadContract(contractId: number): Promise<{
  contract: AnyDoc;
  pkg: StrategicMasterAgreementPackage;
  lifecycle: ReturnType<typeof normalizeLifecyclePackage>;
}> {
  const payload = await getPayload({ config });
  const contract = (await payload.findByID({
    collection: "contracts" as never,
    id: contractId,
    depth: 0,
    overrideAccess: true,
  })) as AnyDoc;
  const pkg = parseStrategicMasterAgreementPackage(contract.legalProvisions);
  if (!pkg) throw new Error("Strategic package missing.");
  return { contract, pkg, lifecycle: normalizeLifecyclePackage(contract.lifecyclePackage) };
}

function patchPackage(
  legalProvisions: unknown,
  patch: Partial<StrategicMasterAgreementPackage>,
): Record<string, unknown> {
  const root = (legalProvisions ?? {}) as Record<string, unknown>;
  const pkg = root.strategicMasterAgreement as StrategicMasterAgreementPackage;
  return {
    ...root,
    strategicMasterAgreement: { ...pkg, ...patch },
  };
}

export async function approvePrimalFounderCommercialTerms(input: {
  contractId: number;
  actorEmail?: string | null;
}) {
  const { contract, pkg, lifecycle } = await loadContract(input.contractId);
  if (pkg.founderCommercialTermsApproved) {
    return { alreadyApproved: true as const };
  }
  const nextPkg: StrategicMasterAgreementPackage = {
    ...pkg,
    founderCommercialTermsApproved: true,
    executionReleaseBlockers: (pkg.executionReleaseBlockers ?? []).filter(
      (row) => !row.includes("Founder approval of commercial terms"),
    ),
  };
  let nextLifecycle = appendAudit(lifecycle, {
    actor: input.actorEmail,
    action: "strategic-agreement.founder-commercial-approved",
    toStatus: String(contract.status),
  });
  const payload = await getPayload({ config });
  await payload.update({
    collection: "contracts" as never,
    id: input.contractId,
    data: {
      legalProvisions: patchPackage(contract.legalProvisions, nextPkg),
      lifecyclePackage: nextLifecycle,
    } as never,
    overrideAccess: true,
  });
  return { alreadyApproved: false as const };
}

export async function enablePrimalExecutionWorkflow(input: {
  contractId: number;
  actorEmail?: string | null;
}) {
  const { contract, pkg, lifecycle } = await loadContract(input.contractId);
  if (!pkg.founderCommercialTermsApproved) {
    throw new Error("Approve commercial terms before enabling execution workflow.");
  }
  const blockers = pkg.executionReleaseBlockers ?? [];
  if (blockers.length > 0) {
    throw new Error(`Execution prerequisites remain: ${blockers.join(" ")}`);
  }
  const nextPkg: StrategicMasterAgreementPackage = {
    ...pkg,
    executionWorkflowEnabled: true,
    signingConfigured: true,
  };
  let nextLifecycle = appendAudit(lifecycle, {
    actor: input.actorEmail,
    action: "strategic-agreement.execution-workflow-enabled",
    toStatus: String(contract.status),
  });
  const payload = await getPayload({ config });
  await payload.update({
    collection: "contracts" as never,
    id: input.contractId,
    data: {
      legalProvisions: patchPackage(contract.legalProvisions, nextPkg),
      lifecyclePackage: nextLifecycle,
    } as never,
    overrideAccess: true,
  });
  return { enabled: true };
}