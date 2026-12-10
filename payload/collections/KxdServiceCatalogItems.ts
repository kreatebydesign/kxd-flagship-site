import type { CollectionConfig } from "payload";
import { isStudioPayloadOperator, studioOperatorFieldAccess } from "../access/index.ts";
import { PAYLOAD_GROUPS } from "../admin/groups.ts";

/**
 * Stage C — founder-only commercial service catalog (schema foundation).
 * Pricing fields are operator-visible only. Not client-facing until published via future surfaces.
 */
export const KxdServiceCatalogItems: CollectionConfig = {
  slug: "kxd-service-catalog-items",
  labels: { singular: "Service catalog item", plural: "Service catalog" },
  defaultSort: "sortOrder",
  lockDocuments: false,
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "sku", "category", "status", "listPriceCents", "updatedAt"],
    group: PAYLOAD_GROUPS.kxdOs,
    description:
      "Internal KXD service catalog for proposals and agreements. Draft until founder publishes.",
  },
  access: {
    read: ({ req: { user } }) => isStudioPayloadOperator(user),
    create: ({ req: { user } }) => isStudioPayloadOperator(user),
    update: ({ req: { user } }) => isStudioPayloadOperator(user),
    delete: ({ req: { user } }) => isStudioPayloadOperator(user),
  },
  fields: [
    {
      name: "sku",
      type: "text",
      required: true,
      unique: true,
      index: true,
    },
    { name: "title", type: "text", required: true },
    { name: "description", type: "textarea" },
    {
      name: "category",
      type: "select",
      required: true,
      defaultValue: "project",
      options: [
        { label: "Project", value: "project" },
        { label: "Retainer", value: "retainer" },
        { label: "Advisory", value: "advisory" },
        { label: "Platform", value: "platform" },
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
        { label: "Published (internal)", value: "published" },
        { label: "Retired", value: "retired" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "listPriceCents",
      type: "number",
      label: "List price (USD cents)",
      admin: {
        description: "Founder-only planning reference. Not a client quote.",
      },
      access: { read: studioOperatorFieldAccess, update: studioOperatorFieldAccess },
    },
    {
      name: "sortOrder",
      type: "number",
      defaultValue: 100,
      admin: { position: "sidebar" },
    },
    { name: "internalNotes", type: "textarea", access: { read: studioOperatorFieldAccess, update: studioOperatorFieldAccess } },
  ],
};