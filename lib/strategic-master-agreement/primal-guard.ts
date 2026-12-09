import type { StrategicMasterAgreementPackage } from "./types";

const PRIMAL_STRATEGIC_SEED_KEYS = [
  "primal-motorsports-master-strategic-v3",
  "primal-motorsports-master-strategic-v4",
  "primal-motorsports-master-strategic-v5",
] as const;

export function isPrimalStrategicSeedKey(seedKey: string | undefined | null): boolean {
  if (!seedKey) return false;
  return (PRIMAL_STRATEGIC_SEED_KEYS as readonly string[]).includes(seedKey);
}

/** Blocks live signing until founder enables execution workflow on the package. */
export function isPrimalStrategicSigningBlocked(
  seedKey: string | undefined | null,
  pkg?: Pick<StrategicMasterAgreementPackage, "executionWorkflowEnabled"> | null,
): boolean {
  if (!isPrimalStrategicSeedKey(seedKey)) return false;
  return !pkg?.executionWorkflowEnabled;
}

export function isPrimalStrategicExportFilename(seedKey: string | undefined | null): boolean {
  return Boolean(seedKey?.startsWith("primal-motorsports-master-strategic-"));
}