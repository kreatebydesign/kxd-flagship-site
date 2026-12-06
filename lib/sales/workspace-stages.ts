/**
 * Presentational Sales Pipeline stages mapped onto existing sales-leads.status.
 * Operator language aligned with live sales motion (Tyler, Teresa, Cathy).
 */

import type { LeadStatus } from "./types";
import { PIPELINE_STATUS_LABEL } from "./pipeline-status";

export const WORKSPACE_SECTIONS = [
  {
    id: "new-leads",
    label: "New Lead",
    description: "Fresh intake, not yet in active outreach",
    statuses: ["new"] as const satisfies readonly LeadStatus[],
  },
  {
    id: "contacting",
    label: "Contacting",
    description: "Outbound and first conversations",
    statuses: ["discovery"] as const satisfies readonly LeadStatus[],
  },
  {
    id: "qualified",
    label: "Qualified",
    description: "Fit confirmed; advancing deliberately",
    statuses: ["qualified"] as const satisfies readonly LeadStatus[],
  },
  {
    id: "meeting-scheduled",
    label: "Meeting Scheduled",
    description: "Calendar set with prospect or founder",
    statuses: ["meeting-scheduled"] as const satisfies readonly LeadStatus[],
  },
  {
    id: "proposal-decision",
    label: "Proposal / Estimate",
    description: "Scope, pricing, or decision in flight",
    statuses: ["proposal", "negotiation"] as const satisfies readonly LeadStatus[],
  },
  {
    id: "follow-up",
    label: "Follow Up",
    description: "Waiting on prospect; timed next step",
    statuses: ["follow-up"] as const satisfies readonly LeadStatus[],
  },
  {
    id: "nurture",
    label: "Nurture",
    description: "Long-cycle; intentional stay-in-touch",
    statuses: ["nurturing"] as const satisfies readonly LeadStatus[],
  },
  {
    id: "won",
    label: "Won",
    description: "Converted into business",
    statuses: ["won"] as const satisfies readonly LeadStatus[],
  },
  {
    id: "not-moving",
    label: "Lost",
    description: "Closed out or not a fit",
    statuses: ["lost"] as const satisfies readonly LeadStatus[],
  },
] as const;

export type WorkspaceSectionId = (typeof WORKSPACE_SECTIONS)[number]["id"];

export const STATUS_TO_SECTION: Record<string, WorkspaceSectionId> = {
  new: "new-leads",
  discovery: "contacting",
  qualified: "qualified",
  "meeting-scheduled": "meeting-scheduled",
  nurturing: "nurture",
  "follow-up": "follow-up",
  proposal: "proposal-decision",
  negotiation: "proposal-decision",
  won: "won",
  lost: "not-moving",
};

export const SECTION_LABEL: Record<WorkspaceSectionId, string> = Object.fromEntries(
  WORKSPACE_SECTIONS.map((s) => [s.id, s.label]),
) as Record<WorkspaceSectionId, string>;

/** Operator-facing move targets (underlying status values). */
export const WORKSPACE_MOVES: Record<string, { status: LeadStatus; label: string }[]> = {
  new: [
    { status: "discovery", label: PIPELINE_STATUS_LABEL.discovery },
    { status: "qualified", label: PIPELINE_STATUS_LABEL.qualified },
    { status: "nurturing", label: PIPELINE_STATUS_LABEL.nurturing },
    { status: "lost", label: PIPELINE_STATUS_LABEL.lost },
  ],
  discovery: [
    { status: "qualified", label: PIPELINE_STATUS_LABEL.qualified },
    { status: "meeting-scheduled", label: PIPELINE_STATUS_LABEL["meeting-scheduled"] },
    { status: "follow-up", label: PIPELINE_STATUS_LABEL["follow-up"] },
    { status: "lost", label: PIPELINE_STATUS_LABEL.lost },
  ],
  qualified: [
    { status: "meeting-scheduled", label: PIPELINE_STATUS_LABEL["meeting-scheduled"] },
    { status: "proposal", label: PIPELINE_STATUS_LABEL.proposal },
    { status: "follow-up", label: PIPELINE_STATUS_LABEL["follow-up"] },
    { status: "lost", label: PIPELINE_STATUS_LABEL.lost },
  ],
  "meeting-scheduled": [
    { status: "proposal", label: PIPELINE_STATUS_LABEL.proposal },
    { status: "follow-up", label: PIPELINE_STATUS_LABEL["follow-up"] },
    { status: "nurturing", label: PIPELINE_STATUS_LABEL.nurturing },
    { status: "lost", label: PIPELINE_STATUS_LABEL.lost },
  ],
  "follow-up": [
    { status: "qualified", label: PIPELINE_STATUS_LABEL.qualified },
    { status: "proposal", label: PIPELINE_STATUS_LABEL.proposal },
    { status: "nurturing", label: PIPELINE_STATUS_LABEL.nurturing },
    { status: "lost", label: PIPELINE_STATUS_LABEL.lost },
  ],
  nurturing: [
    { status: "discovery", label: PIPELINE_STATUS_LABEL.discovery },
    { status: "qualified", label: PIPELINE_STATUS_LABEL.qualified },
    { status: "proposal", label: PIPELINE_STATUS_LABEL.proposal },
    { status: "lost", label: PIPELINE_STATUS_LABEL.lost },
  ],
  proposal: [
    { status: "negotiation", label: PIPELINE_STATUS_LABEL.negotiation },
    { status: "won", label: PIPELINE_STATUS_LABEL.won },
    { status: "follow-up", label: PIPELINE_STATUS_LABEL["follow-up"] },
    { status: "lost", label: PIPELINE_STATUS_LABEL.lost },
  ],
  negotiation: [
    { status: "won", label: PIPELINE_STATUS_LABEL.won },
    { status: "follow-up", label: PIPELINE_STATUS_LABEL["follow-up"] },
    { status: "lost", label: PIPELINE_STATUS_LABEL.lost },
  ],
};