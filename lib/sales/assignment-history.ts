import "server-only";

import type { Payload } from "payload";
import { relUserId } from "@/lib/staff/sales/access";

export type SalesLeadAssignmentChangeSource =
  | "inbound_auto"
  | "founder_operator"
  | "staff_create"
  | "manual_payload"
  | "system";

export async function recordSalesLeadAssignmentEvent(input: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload: Payload | any;
  leadId: number;
  previousAssigneeUserId: number | null;
  newAssigneeUserId: number | null;
  changeSource: SalesLeadAssignmentChangeSource;
  actorUserId?: number | null;
  note?: string;
  idempotencyKey?: string;
}): Promise<void> {
  const prev = input.previousAssigneeUserId;
  const next = input.newAssigneeUserId;
  if (prev === next) return;

  const recordedAt = new Date().toISOString();
  const idempotencyKey =
    input.idempotencyKey ??
    `lead:${input.leadId}:${prev ?? "none"}->${next ?? "none"}:${recordedAt}`;

  const existing = await input.payload.find({
    collection: "sales-lead-assignment-events",
    where: { idempotencyKey: { equals: idempotencyKey } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (existing.docs[0]) return;

  await input.payload.create({
    collection: "sales-lead-assignment-events",
    data: {
      lead: input.leadId,
      previousAssignee: prev ?? undefined,
      newAssignee: next ?? undefined,
      changeSource: input.changeSource,
      actorUser: input.actorUserId ?? undefined,
      recordedAt,
      idempotencyKey,
      note: input.note,
    },
    overrideAccess: true,
  });
}

export function assignmentUserIdFromDoc(doc: unknown): number | null {
  if (!doc || typeof doc !== "object") return null;
  return relUserId((doc as { assignedStaffUser?: unknown }).assignedStaffUser);
}