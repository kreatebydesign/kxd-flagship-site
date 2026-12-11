import type { CollectionConfig } from "payload";
import { isStudioPayloadOperator } from "../access/index.ts";
import { PAYLOAD_GROUPS } from "../admin/groups.ts";
import { RADAR_PIPELINE_STAGES } from "../../lib/sales-intelligence/radar/pipeline.ts";

export const SalesRadarReviews: CollectionConfig = {
  slug: "sales-radar-reviews",
  labels: { singular: "Radar Review", plural: "Radar Reviews" },
  defaultSort: "-updatedAt",
  lockDocuments: false,
  admin: {
    useAsTitle: "businessName",
    defaultColumns: ["businessName", "stage", "intentClass", "priority", "updatedAt"],
    group: PAYLOAD_GROUPS.kxdOs,
    description: "Opportunity Radar review queue — manual intake and founder qualification.",
  },
  access: {
    read: ({ req: { user } }) => isStudioPayloadOperator(user),
    create: ({ req: { user } }) => isStudioPayloadOperator(user),
    update: ({ req: { user } }) => isStudioPayloadOperator(user),
    delete: ({ req: { user } }) => isStudioPayloadOperator(user),
  },
  fields: [
    { name: "organizationId", type: "number", required: true, admin: { position: "sidebar" } },
    {
      name: "stage",
      type: "select",
      required: true,
      defaultValue: "review-queue",
      options: RADAR_PIPELINE_STAGES.map((value) => ({ label: value, value })),
    },
    {
      name: "intentClass",
      type: "select",
      options: [
        { label: "HOT", value: "HOT" },
        { label: "WARM", value: "WARM" },
        { label: "WATCH", value: "WATCH" },
        { label: "REJECTED", value: "REJECTED" },
      ],
    },
    { name: "businessName", type: "text", required: true },
    { name: "businessIdentityVerified", type: "checkbox", defaultValue: false },
    {
      name: "contactVerificationStatus",
      type: "select",
      defaultValue: "unverified",
      options: [
        { label: "Unverified", value: "unverified" },
        { label: "Partial", value: "partial" },
        { label: "Verified", value: "verified" },
      ],
    },
    { name: "evidenceSummary", type: "textarea" },
    {
      name: "evidenceConfidence",
      type: "select",
      options: [
        { label: "Low", value: "low" },
        { label: "Medium", value: "medium" },
        { label: "High", value: "high" },
      ],
    },
    { name: "buyingSignals", type: "textarea" },
    { name: "serviceFit", type: "textarea" },
    {
      name: "priority",
      type: "select",
      defaultValue: "normal",
      options: [
        { label: "Low", value: "low" },
        { label: "Normal", value: "normal" },
        { label: "High", value: "high" },
      ],
    },
    { name: "qualificationRationale", type: "textarea" },
    {
      name: "duplicateOf",
      type: "relationship",
      relationTo: "sales-radar-reviews",
    },
    { name: "rejectionReason", type: "textarea" },
    {
      name: "assignedStaffUser",
      type: "relationship",
      relationTo: "users",
      admin: { position: "sidebar" },
    },
    {
      name: "researchLead",
      type: "relationship",
      relationTo: "research-leads",
    },
    {
      name: "salesLead",
      type: "relationship",
      relationTo: "sales-leads",
    },
    {
      name: "sourceUrls",
      type: "array",
      fields: [{ name: "url", type: "text", required: true }],
    },
    { name: "sourceCapturedAt", type: "date" },
    {
      name: "providerExecutionStatus",
      type: "select",
      defaultValue: "idle",
      options: [
        { label: "Idle", value: "idle" },
        { label: "Pending", value: "pending" },
        { label: "Failed", value: "failed" },
        { label: "Complete", value: "complete" },
      ],
    },
    { name: "researchCostCents", type: "number", defaultValue: 0 },
    {
      name: "createdByStaffUser",
      type: "relationship",
      relationTo: "users",
      admin: { position: "sidebar", readOnly: true },
    },
  ],
};