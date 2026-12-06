const PRIMAL_STRATEGIC_SEED_KEYS_BLOCKED_FROM_SIGNING = [
  "primal-motorsports-master-strategic-v3",
  "primal-motorsports-master-strategic-v4",
  "primal-motorsports-master-strategic-v5",
] as const;

export function isPrimalStrategicSigningBlocked(seedKey: string | undefined | null): boolean {
  if (!seedKey) return false;
  return (PRIMAL_STRATEGIC_SEED_KEYS_BLOCKED_FROM_SIGNING as readonly string[]).includes(seedKey);
}

export function isPrimalStrategicExportFilename(seedKey: string | undefined | null): boolean {
  return Boolean(seedKey?.startsWith("primal-motorsports-master-strategic-"));
}