import type { CollectionConfig } from "payload";
import { isStudioPayloadOperator } from "../access/index.ts";
import { PAYLOAD_GROUPS } from "../admin/groups.ts";
import { SCOREBOARD_POINT_CATALOG } from "../../lib/sales-intelligence/performance/catalog.ts";

const EVENT_KIND_OPTIONS = Object.keys(SCOREBOARD_POINT_CATALOG).map((key) => ({
  label: key.replace(/([A-Z])/g, " $1").trim(),
  value: key,
}));

export const SalesAchievementEvents: CollectionConfig = {
  slug: "sales-achievement-events",
  labels: { singular: "Sales Achievement Event", plural: "Sales Achievement Events" },
  defaultSort: "-awardedAt",
  lockDocuments: false,
  admin: {
    useAsTitle: "sourceEventKey",
    defaultColumns: ["eventKind", "points", "staffUser", "status", "awardedAt"],
    group: PAYLOAD_GROUPS.kxdOs,
    description:
      "Team scoreboard ledger. Points are nonfinancial achievements, separate from payroll.",
  },
  access: {
    read: ({ req: { user } }) => isStudioPayloadOperator(user),
    create: ({ req: { user } }) => isStudioPayloadOperator(user),
    update: ({ req: { user } }) => isStudioPayloadOperator(user),
    delete: ({ req: { user } }) => isStudioPayloadOperator(user),
  },
  fields: [
    {
      name: "eventKind",
      type: "select",
      required: true,
      options: EVENT_KIND_OPTIONS,
    },
    { name: "points", type: "number", required: true },
    {
      name: "staffUser",
      type: "relationship",
      relationTo: "users",
      required: true,
      admin: { position: "sidebar" },
    },
    {
      name: "sourceEventKey",
      type: "text",
      required: true,
      unique: true,
      index: true,
    },
    {
      name: "sourceType",
      type: "select",
      required: true,
      options: [
        { label: "Booking", value: "booking" },
        { label: "Activity", value: "activity" },
        { label: "Lead", value: "lead" },
        { label: "Manual", value: "manual" },
        { label: "Reversal", value: "reversal" },
      ],
    },
    {
      name: "sourceBooking",
      type: "relationship",
      relationTo: "sales-meeting-bookings",
    },
    {
      name: "sourceLead",
      type: "relationship",
      relationTo: "sales-leads",
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "active",
      options: [
        { label: "Active", value: "active" },
        { label: "Reversed", value: "reversed" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "reversedByEvent",
      type: "relationship",
      relationTo: "sales-achievement-events",
    },
    {
      name: "awardedAt",
      type: "date",
      required: true,
      admin: { date: { pickerAppearance: "dayAndTime" } },
    },
    { name: "weekKey", type: "text", index: true },
    { name: "monthKey", type: "text", index: true },
    { name: "auditNote", type: "textarea" },
  ],
};