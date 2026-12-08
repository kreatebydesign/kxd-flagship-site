/**
 * Operator-facing pipeline stages (maps onto sales-leads.status).
 * Legacy status values remain valid; labels are human and premium.
 */

import type { LeadStatus } from "./types";

export const PIPELINE_STATUS_OPTIONS: {
  value: LeadStatus;
  label: string;
  description: string;
}[] = [
  { value: "new", label: "New Lead", description: "Accepted, not yet in active outreach" },
  { value: "discovery", label: "Contacting", description: "Outreach in progress" },
  { value: "qualified", label: "Qualified", description: "Fit confirmed, moving forward" },
  {
    value: "meeting-scheduled",
    label: "Meeting Scheduled",
    description: "Founder or team meeting on calendar",
  },
  { value: "proposal", label: "Proposal / Estimate", description: "Scope and commercial work active" },
  { value: "negotiation", label: "Proposal / Decision", description: "Decision and terms in motion" },
  { value: "follow-up", label: "Follow Up", description: "Active follow-up; awaiting response" },
  { value: "nurturing", label: "Nurture", description: "Long-cycle relationship; timed touches" },
  { value: "won", label: "Won", description: "Converted to client or signed work" },
  { value: "lost", label: "Lost", description: "Not moving forward" },
];

export const PIPELINE_STATUS_LABEL: Record<string, string> = Object.fromEntries(
  PIPELINE_STATUS_OPTIONS.map((o) => [o.value, o.label]),
);

export function pipelineStatusLabel(status: string | null | undefined): string {
  const key = String(status ?? "new");
  return PIPELINE_STATUS_LABEL[key] ?? key.replace(/-/g, " ");
}