import "server-only";

import type { StaffActor } from "@/lib/staff/types";
import { COMPENSATION_TEMPLATE_CATHY_LUNGER_DRAFT } from "@/lib/staff/compensation/templates";
import { resolveDbTarget } from "../../../scripts/lib/payload-db-target";

export type StaffSalesEarningsView = {
  payrollConnected: boolean;
  compensationDraftLabel: string | null;
  compensationStatus: string | null;
  myTimePayHref: string;
  commissionDisclosure: string;
};

export async function loadStaffSalesEarningsView(
  actor: StaffActor,
): Promise<StaffSalesEarningsView> {
  const target = resolveDbTarget();
  const payrollConnected = target.kind !== "sqlite";

  const isClientDevelopment = actor.staffRole === "client_development_specialist";
  const draft = isClientDevelopment ? COMPENSATION_TEMPLATE_CATHY_LUNGER_DRAFT : null;

  return {
    payrollConnected,
    compensationDraftLabel: draft?.label ?? null,
    compensationStatus: draft?.status ?? null,
    myTimePayHref: "/admin/operations/staff/my-time-pay",
    commissionDisclosure:
      "Commission percentages describe eligible attributed collected project revenue for your role. They do not expose other employees' earnings or contract totals.",
  };
}