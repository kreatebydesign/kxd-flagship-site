import type { CollectionConfig } from "payload";
import {
  isAuthenticated,
  studioOperatorFieldAccess,
} from "../access/index.ts";
import { PAYLOAD_GROUPS } from "../admin/groups.ts";
import { salesLeadAssignmentHistoryAfterChange } from "../hooks/sales-lead-assignment-history.ts";
import { salesLeadProspectEligibilityBeforeChange } from "../hooks/sales-lead-prospect-eligibility.ts";

export const SalesLeads: CollectionConfig = {
  slug: "sales-leads",
  labels: { singular: "Sales Lead", plural: "Sales Leads" },
  defaultSort: "-updatedAt",
  lockDocuments: false,
  admin: {
    useAsTitle: "companyName",
    defaultColumns: [
      "companyName",
      "contactName",
      "status",
      "estimatedValue",
      "probability",
      "nextFollowUp",
      "updatedAt",
    ],
    group: PAYLOAD_GROUPS.kxdOs,
    description: "KXD Sales Engine — pipeline leads. Dashboard: /admin/sales",
  },
  access: {
    read: isAuthenticated,
    create: isAuthenticated,
    update: isAuthenticated,
    delete: isAuthenticated,
  },
  hooks: {
    beforeChange: [salesLeadProspectEligibilityBeforeChange],
    afterChange: [salesLeadAssignmentHistoryAfterChange],
  },
  fields: [
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "new",
      label: "Pipeline Status",
      options: [
        { label: "New Lead", value: "new" },
        { label: "Contacting", value: "discovery" },
        { label: "Qualified", value: "qualified" },
        { label: "Meeting Scheduled", value: "meeting-scheduled" },
        { label: "Proposal / Estimate", value: "proposal" },
        { label: "Proposal / Decision", value: "negotiation" },
        { label: "Follow Up", value: "follow-up" },
        { label: "Nurture", value: "nurturing" },
        { label: "Won", value: "won" },
        { label: "Lost", value: "lost" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "source",
      type: "text",
      label: "Operational Source",
      admin: {
        position: "sidebar",
        description:
          "Intake/operator classification. Measured acquisition remains on the linked source inquiry.",
      },
    },
    {
      name: "assignedTo",
      type: "text",
      label: "Assigned To",
      admin: { position: "sidebar" },
    },
    {
      name: "sourceResearchLead",
      type: "relationship",
      relationTo: "research-leads",
      label: "Source Research Lead",
      unique: true,
      admin: {
        position: "sidebar",
        description: "Original Junior Creator / Research Desk intake record.",
        readOnly: true,
      },
    },
    {
      name: "sourceInquiry",
      type: "relationship",
      relationTo: "inquiries",
      label: "Source Inquiry",
      unique: true,
      admin: {
        position: "sidebar",
        description: "Original /contact inquiry intake record.",
        readOnly: true,
      },
    },
    {
      name: "sourceProjectInquiry",
      type: "relationship",
      relationTo: "project-inquiries",
      label: "Source Project Inquiry",
      unique: true,
      admin: {
        position: "sidebar",
        description: "Original /start-project intake record.",
        readOnly: true,
      },
    },
    {
      name: "sourceWebsiteAudit",
      type: "relationship",
      relationTo: "website-audits",
      label: "Source Website Audit",
      unique: true,
      admin: {
        position: "sidebar",
        description: "Original Website Audit diagnostic lead.",
        readOnly: true,
      },
    },
    {
      name: "sourcedByStaffUser",
      type: "relationship",
      relationTo: "users",
      label: "Sourced By (Staff)",
      admin: {
        position: "sidebar",
        description:
          "Internal staff who originated this prospect (Staff Sales Development).",
        readOnly: true,
      },
    },
    {
      name: "assignedStaffUser",
      type: "relationship",
      relationTo: "users",
      label: "Assigned Staff (Sales)",
      admin: {
        position: "sidebar",
        description:
          "Operator-assigned staff owner for follow-up. Does not grant partner commission.",
      },
    },
    {
      name: "sourcedByJuniorCreator",
      type: "relationship",
      relationTo: "junior-creator-users",
      label: "Sourced By (Junior Creator)",
      admin: {
        position: "sidebar",
        description: "Attribution — survives promote → conversation → won.",
        readOnly: true,
      },
    },
    {
      name: "sourcePartnerReferral",
      type: "relationship",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      relationTo: "partner-referrals" as any,
      label: "Source Partner Referral",
      unique: true,
      admin: {
        position: "sidebar",
        description: "Original Partner Portal referral intake record.",
        readOnly: true,
      },
    },
    {
      name: "sourcedByPartner",
      type: "relationship",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      relationTo: "kxd-partner-profiles" as any,
      label: "Sourced By (Partner)",
      admin: {
        position: "sidebar",
        description: "Partner attribution — survives promote → conversation → won.",
        readOnly: true,
      },
    },
    {
      name: "sourcedByName",
      type: "text",
      label: "Sourced By Name",
      admin: {
        position: "sidebar",
        description: "Denormalized researcher/partner name for operator display.",
        readOnly: true,
      },
    },
    {
      name: "opportunityUrl",
      type: "text",
      label: "Opportunity URL",
      admin: {
        description: "Exact opportunity page URL. Never put email addresses here.",
      },
    },
    {
      name: "nextAction",
      type: "select",
      label: "Next Action",
      defaultValue: "none",
      options: [
        { label: "Respond today", value: "respond-today" },
        { label: "Follow up tomorrow", value: "follow-up-tomorrow" },
        { label: "Waiting on prospect", value: "waiting-on-prospect" },
        { label: "Send proposal", value: "send-proposal" },
        { label: "Review scope", value: "review-scope" },
        { label: "No action scheduled", value: "none" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "nextActionNote",
      type: "text",
      label: "Next Action Note",
      admin: { position: "sidebar" },
    },
    {
      name: "lostReason",
      type: "select",
      label: "Lost Reason",
      options: [
        { label: "No response", value: "no-response" },
        { label: "Budget", value: "budget" },
        { label: "Timing", value: "timing" },
        { label: "Chose competitor", value: "chose-competitor" },
        { label: "Not a fit", value: "not-a-fit" },
        { label: "Project cancelled", value: "project-cancelled" },
        { label: "Other", value: "other" },
      ],
      admin: {
        position: "sidebar",
        description: "Required when moving an opportunity to Not Moving / Lost.",
      },
    },
    {
      name: "researchSubmittedAt",
      type: "date",
      label: "Original Research Submitted",
      admin: {
        position: "sidebar",
        readOnly: true,
        date: { pickerAppearance: "dayAndTime" },
      },
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "Lead",
          fields: [
            { name: "companyName", type: "text", required: true, label: "Company / Prospect" },
            { name: "contactName", type: "text", required: true, label: "Contact Name" },
            { name: "email", type: "email", label: "Email" },
            { name: "phone", type: "text", label: "Phone" },
            { name: "website", type: "text", label: "Website" },
            { name: "industry", type: "text", label: "Service interest" },
            { name: "location", type: "text", label: "Location" },
            {
              name: "internalPriority",
              type: "select",
              label: "Internal priority",
              defaultValue: "standard",
              options: [
                { label: "Standard", value: "standard" },
                { label: "Elevated", value: "elevated" },
                { label: "Founder review", value: "founder-review" },
              ],
            },
            {
              name: "founderMeetingState",
              type: "select",
              label: "Founder meeting",
              defaultValue: "not-scheduled",
              options: [
                { label: "Not scheduled", value: "not-scheduled" },
                { label: "Requested", value: "requested" },
                { label: "Scheduled", value: "scheduled" },
                { label: "Completed", value: "completed" },
              ],
            },
            {
              name: "proposalReadiness",
              type: "select",
              label: "Proposal readiness",
              defaultValue: "not-ready",
              options: [
                { label: "Not ready", value: "not-ready" },
                { label: "Discovery incomplete", value: "discovery-incomplete" },
                { label: "Ready for draft", value: "ready-draft" },
                { label: "Ready for founder review", value: "ready-founder" },
                { label: "Sent", value: "sent" },
              ],
            },
            {
              name: "tags",
              type: "text",
              label: "Tags",
              admin: { description: "Comma-separated tags." },
            },
            { name: "notes", type: "textarea", label: "Notes" },
          ],
        },
        {
          label: "Forecast",
          fields: [
            {
              name: "estimatedValue",
              type: "number",
              label: "Estimated Value ($)",
              access: { read: studioOperatorFieldAccess, update: studioOperatorFieldAccess },
            },
            {
              name: "estimatedMRR",
              type: "number",
              label: "Estimated MRR ($)",
              access: { read: studioOperatorFieldAccess, update: studioOperatorFieldAccess },
            },
            {
              name: "probability",
              type: "number",
              label: "Close Probability (%)",
              min: 0,
              max: 100,
              defaultValue: 25,
              access: { read: studioOperatorFieldAccess, update: studioOperatorFieldAccess },
            },
            {
              name: "nextFollowUp",
              type: "date",
              label: "Next Follow-Up",
              admin: { date: { pickerAppearance: "dayAndTime" } },
            },
          ],
        },
      ],
    },
  ],
};
