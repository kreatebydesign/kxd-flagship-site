import type { CollectionConfig } from "payload";
import { isStudioPayloadOperator } from "../access/index.ts";
import { PAYLOAD_GROUPS } from "../admin/groups.ts";

export const SalesProspectSuppressions: CollectionConfig = {
  slug: "sales-prospect-suppressions",
  labels: {
    singular: "Prospect Suppression",
    plural: "Prospect Suppressions",
  },
  defaultSort: "-updatedAt",
  lockDocuments: false,
  admin: {
    useAsTitle: "label",
    defaultColumns: ["label", "status", "reason", "updatedAt"],
    group: PAYLOAD_GROUPS.kxdOs,
    description:
      "Founder-managed identities blocked from new-client prospecting and inbound auto-assignment. Does not alter client records or historical sales data.",
  },
  access: {
    read: ({ req: { user } }) => isStudioPayloadOperator(user),
    create: ({ req: { user } }) => isStudioPayloadOperator(user),
    update: ({ req: { user } }) => isStudioPayloadOperator(user),
    delete: ({ req: { user } }) => isStudioPayloadOperator(user),
  },
  fields: [
    {
      name: "label",
      type: "text",
      required: true,
      admin: { description: "Short name for operator reference." },
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "active",
      options: [
        { label: "Active", value: "active" },
        { label: "Inactive", value: "inactive" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "reason",
      type: "textarea",
      required: true,
      admin: { description: "Auditable reason (shown in blocked responses)." },
    },
    {
      name: "companyNames",
      type: "array",
      label: "Company name aliases",
      fields: [{ name: "value", type: "text", required: true }],
    },
    {
      name: "domains",
      type: "array",
      label: "Domains",
      fields: [{ name: "value", type: "text", required: true }],
    },
    {
      name: "emails",
      type: "array",
      label: "Contact emails",
      fields: [{ name: "value", type: "text", required: true }],
    },
    {
      name: "linkedClient",
      type: "relationship",
      relationTo: "clients",
      admin: {
        position: "sidebar",
        description: "Optional link to an existing client record (reference only).",
      },
    },
    {
      name: "recordedAt",
      type: "date",
      admin: {
        position: "sidebar",
        date: { pickerAppearance: "dayAndTime" },
        readOnly: true,
      },
      hooks: {
        beforeValidate: [
          ({ value, operation }) =>
            operation === "create" && !value ? new Date().toISOString() : value,
        ],
      },
    },
  ],
};