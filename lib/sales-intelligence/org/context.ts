import "server-only";

import { bootstrapKxdConnectOrganization } from "@/lib/connect/bootstrap";
import { CONNECT_KXD_ORGANIZATION_KEY } from "@/lib/connect/types";

export type SalesIntelligenceOrgContext = {
  organizationId: number;
  organizationKey: typeof CONNECT_KXD_ORGANIZATION_KEY;
};

let cachedOrgId: number | null = null;

/**
 * Resolves KXD as the active organization for new Sales Intelligence records.
 * Does not imply full multi-tenant isolation.
 */
export async function resolveSalesIntelligenceOrgContext(): Promise<SalesIntelligenceOrgContext> {
  if (cachedOrgId != null && cachedOrgId > 0) {
    return { organizationId: cachedOrgId, organizationKey: CONNECT_KXD_ORGANIZATION_KEY };
  }
  const boot = await bootstrapKxdConnectOrganization();
  cachedOrgId = boot.organizationId;
  return {
    organizationId: boot.organizationId,
    organizationKey: CONNECT_KXD_ORGANIZATION_KEY,
  };
}