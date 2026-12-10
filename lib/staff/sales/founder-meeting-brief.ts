import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";
import { buildDeterministicFounderMeetingBrief } from "@/lib/sales-intelligence/executive/meeting-brief";
import { isStaffVisibleSalesActivity } from "./projection";
import type { SalesLeadDoc } from "./access";
import type { StaffActor } from "@/lib/staff/types";
import { isFounderOrAdmin } from "@/lib/staff/permissions";

export async function loadFounderMeetingBriefForLead(input: {
  actor: StaffActor;
  leadId: number;
}): Promise<ReturnType<typeof buildDeterministicFounderMeetingBrief> | null> {
  if (!isFounderOrAdmin(input.actor)) return null;

  const payload = await getPayload({ config });
  let lead: SalesLeadDoc;
  try {
    lead = (await payload.findByID({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: "sales-leads" as any,
      id: input.leadId,
      depth: 0,
      overrideAccess: true,
    })) as SalesLeadDoc;
  } catch {
    return null;
  }

  if (!isFounderOrAdmin(input.actor)) {
    return null;
  }

  const activities = await payload.find({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    collection: "sales-activities" as any,
    where: { lead: { equals: input.leadId } },
    limit: 50,
    sort: "-occurredAt",
    depth: 0,
    overrideAccess: true,
  });

  const summaries: string[] = [];
  for (const doc of activities.docs as SalesLeadDoc[]) {
    if (typeof doc.summary === "string" && doc.summary.trim()) {
      summaries.push(doc.summary.trim());
    } else if (isStaffVisibleSalesActivity(doc, input.actor) && doc.title) {
      summaries.push(String(doc.title));
    }
  }

  return buildDeterministicFounderMeetingBrief({
    lead,
    staffNotes: typeof lead.notes === "string" ? lead.notes : null,
    activitySummaries: summaries,
  });
}