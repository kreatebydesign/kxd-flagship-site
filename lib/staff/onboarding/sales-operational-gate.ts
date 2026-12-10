import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";
import type { StaffActor, StaffRoleId } from "../types";
import { ACTIVE_INBOUND_SALES_STAFF_ROLES } from "@/lib/sales/active-sales-operators";

export const STAFF_DOCUMENTS_PATH = "/admin/operations/staff/documents";

const SALES_OPERATOR_ROLES = new Set<StaffRoleId>(ACTIVE_INBOUND_SALES_STAFF_ROLES);

/** Document kinds that must be complete before outbound sales operations. */
const REQUIRED_SALES_DOC_KINDS = ["confidentiality-nda", "employment-agreement"] as const;

const COMPLETE_DOC_STATUSES = new Set([
  "acknowledged",
  "executed",
  "awaiting-operator-signature",
  "executing",
]);

export type SalesOperationalGateResult = {
  ready: boolean;
  missingLabels: string[];
  documentsPath: string;
};

export function staffRoleRequiresSalesOperationalGate(role: StaffRoleId): boolean {
  return SALES_OPERATOR_ROLES.has(role);
}

export async function evaluateSalesOperationalReadiness(
  actor: StaffActor,
): Promise<SalesOperationalGateResult> {
  if (!staffRoleRequiresSalesOperationalGate(actor.staffRole)) {
    return { ready: true, missingLabels: [], documentsPath: STAFF_DOCUMENTS_PATH };
  }

  if (process.env.KXD_PRODUCT_CERT_SKIP_SALES_GATE?.trim() === "1") {
    return { ready: true, missingLabels: [], documentsPath: STAFF_DOCUMENTS_PATH };
  }

  const payload = await getPayload({ config });
  const found = await payload.find({
    collection: "staff-documents",
    where: { staffUser: { equals: actor.userId } },
    limit: 50,
    depth: 0,
    overrideAccess: true,
  });

  const byKind = new Map<string, string>();
  for (const doc of found.docs) {
    const kind = String((doc as { kind?: string }).kind ?? "");
    const status = String((doc as { status?: string }).status ?? "");
    if (COMPLETE_DOC_STATUSES.has(status)) {
      byKind.set(kind, status);
    }
  }

  const missingLabels: string[] = [];
  for (const kind of REQUIRED_SALES_DOC_KINDS) {
    if (!byKind.has(kind)) {
      missingLabels.push(kind.replace(/-/g, " "));
    }
  }

  return {
    ready: missingLabels.length === 0,
    missingLabels,
    documentsPath: STAFF_DOCUMENTS_PATH,
  };
}