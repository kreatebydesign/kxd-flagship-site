import type { CollectionAfterChangeHook, PayloadRequest } from "payload";
import {
  assignmentUserIdFromDoc,
  recordSalesLeadAssignmentEvent,
  type SalesLeadAssignmentChangeSource,
} from "@/lib/sales/assignment-history";
import { staffActorFromUser } from "@/lib/staff/actor";
import { isStudioPayloadOperator } from "../access/index.ts";

function inferChangeSource(
  operation: "create" | "update",
  reqUser: PayloadRequest["user"],
): SalesLeadAssignmentChangeSource {
  if (!reqUser && operation === "create") return "inbound_auto";
  if (operation === "create") return "staff_create";
  if (reqUser && isStudioPayloadOperator(reqUser)) return "founder_operator";
  return "manual_payload";
}

export const salesLeadAssignmentHistoryAfterChange: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  operation,
  req,
  context,
}) => {
  if (context?.skipSalesLeadAssignmentHistory) return;

  const leadId = Number(doc.id);
  if (!leadId) return;

  const prev = assignmentUserIdFromDoc(previousDoc);
  const next = assignmentUserIdFromDoc(doc);
  if (prev === next) return;

  const actor = req.user ? staffActorFromUser(req.user) : null;
  const changeSource =
    (context?.salesLeadAssignmentSource as SalesLeadAssignmentChangeSource | undefined) ??
    inferChangeSource(operation, req.user);

  await recordSalesLeadAssignmentEvent({
    payload: req.payload,
    leadId,
    previousAssigneeUserId: prev,
    newAssigneeUserId: next,
    changeSource,
    actorUserId: actor?.userId ?? null,
    idempotencyKey: `hook:${leadId}:${prev ?? "none"}->${next ?? "none"}:${String(doc.updatedAt ?? doc.createdAt ?? "")}`,
  });
};