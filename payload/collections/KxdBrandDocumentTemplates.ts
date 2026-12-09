import type { CollectionConfig } from "payload";
import { isStudioPayloadOperator } from "../access/index.ts";
import { PAYLOAD_GROUPS } from "../admin/groups.ts";

/**
 * Stage C — registry of brand-scoped document templates (metadata only).
 * Links to existing Staff / contract template collections when populated.
 */
export const KxdBrandDocumentTemplates: CollectionConfig = {
  slug: "kxd-brand-document-templates",
  labels: {
    singular: "Brand document template",
    plural: "Brand document templates",
  },
  defaultSort: "templateKey",
  lockDocuments: false,
  admin: {
    useAsTitle: "title",
    defaultColumns: ["templateKey", "title", "brandScope", "documentKind", "status", "version"],
    group: PAYLOAD_GROUPS.kxdOs,
    description:
      "Registry for KXD and client brand document templates. Does not execute signatures.",
  },
  access: {
    read: ({ req: { user } }) => isStudioPayloadOperator(user),
    create: ({ req: { user } }) => isStudioPayloadOperator(user),
    update: ({ req: { user } }) => isStudioPayloadOperator(user),
    delete: ({ req: { user } }) => isStudioPayloadOperator(user),
  },
  fields: [
    {
      name: "templateKey",
      type: "text",
      required: true,
      unique: true,
      index: true,
    },
    { name: "title", type: "text", required: true },
    {
      name: "brandScope",
      type: "select",
      required: true,
      defaultValue: "kxd",
      options: [
        { label: "KXD OS", value: "kxd" },
        { label: "Client brand", value: "client" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "documentKind",
      type: "select",
      required: true,
      options: [
        { label: "Staff agreement", value: "staff-agreement" },
        { label: "Proposal shell", value: "proposal-shell" },
        { label: "Contract shell", value: "contract-shell" },
        { label: "Policy", value: "policy" },
        { label: "Other", value: "other" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "draft",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Approved for use", value: "approved" },
        { label: "Retired", value: "retired" },
      ],
      admin: { position: "sidebar" },
    },
    { name: "version", type: "text", required: true, defaultValue: "1" },
    {
      name: "staffDocumentTemplate",
      type: "relationship",
      relationTo: "staff-document-templates" as "users",
      admin: { description: "Optional link to Staff HR template record." },
    },
    {
      name: "contractTemplate",
      type: "relationship",
      relationTo: "contract-templates",
      admin: { description: "Optional link to commercial contract template." },
    },
    { name: "notes", type: "textarea" },
  ],
};