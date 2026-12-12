import type { CollectionConfig } from "payload";
import { isStudioPayloadOperator } from "../access/index.ts";
import { PAYLOAD_GROUPS } from "../admin/groups.ts";

export const SalesLeadAssignmentEvents: CollectionConfig = {
  slug: "sales-lead-assignment-events",
  labels: {
    singular: "Sales Lead Assignment Event",
    plural: "Sales Lead Assignment Events",
  },
  defaultSort: "-recordedAt",
  lockDocuments: false,
  admin: {
    useAsTitle: "idempotencyKey",
    defaultColumns: ["lead", "previousAssignee", "newAssignee", "changeSource", "recordedAt"],
    group: PAYLOAD_GROUPS.kxdOs,
    description:
      "Append-only staff ownership history for sales opportunities. Created by KXD OS workflows only.",
  },
  access: {
    read: ({ req: { user } }) => isStudioPayloadOperator(user),
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    {
      name: "lead",
      type: "relationship",
      relationTo: "sales-leads",
      required: true,
      index: true,
    },
    {
      name: "previousAssignee",
      type: "relationship",
      relationTo: "users",
      admin: { description: "Prior assigned staff owner, if any." },
    },
    {
      name: "newAssignee",
      type: "relationship",
      relationTo: "users",
      admin: { description: "New assigned staff owner, if any." },
    },
    {
      name: "changeSource",
      type: "select",
      required: true,
      options: [
        { label: "Inbound rotation", value: "inbound_auto" },
        { label: "Founder / operator", value: "founder_operator" },
        { label: "Staff create", value: "staff_create" },
        { label: "Payload admin", value: "manual_payload" },
        { label: "System", value: "system" },
      ],
    },
    {
      name: "actorUser",
      type: "relationship",
      relationTo: "users",
      admin: { position: "sidebar" },
    },
    {
      name: "recordedAt",
      type: "date",
      required: true,
      index: true,
      admin: { date: { pickerAppearance: "dayAndTime" } },
    },
    {
      name: "idempotencyKey",
      type: "text",
      required: true,
      unique: true,
      index: true,
    },
    { name: "note", type: "textarea" },
  ],
};