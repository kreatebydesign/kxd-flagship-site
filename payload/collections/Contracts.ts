import type { CollectionConfig } from "payload";
import { isAuthenticated } from "../access/index.ts";
import { PAYLOAD_GROUPS } from "../admin/groups.ts";
import { publishContractLifecycleHook } from "../hooks/contracts.ts";
import { publishContractRevenueHook } from "../hooks/revenue-events.ts";

const STATUSES = [
  { label: "Draft", value: "draft" },
  { label: "Internal Review", value: "internal-review" },
  { label: "Approved for Signature", value: "approved-for-signature" },
  { label: "Sent", value: "sent" },
  { label: "Sent for Signature", value: "sent-for-signature" },
  { label: "Viewed", value: "viewed" },
  { label: "Partially Signed", value: "partially-signed" },
  { label: "Signed", value: "signed" },
  { label: "Executed", value: "executed" },
  { label: "Declined", value: "declined" },
  { label: "Expired", value: "expired" },
  { label: "Voided", value: "voided" },
  { label: "Superseded", value: "superseded" },
  { label: "Archived", value: "archived" },
] as const;

const CONTRACT_TYPES = [
  { label: "Service Agreement", value: "service-agreement" },
  { label: "Monthly Retainer", value: "monthly-retainer" },
  { label: "Website Agreement", value: "website-agreement" },
  { label: "Marketing Retainer", value: "marketing-retainer" },
  { label: "CRM Agreement", value: "crm-agreement" },
  { label: "Consulting", value: "consulting" },
  { label: "Custom", value: "custom" },
] as const;

export const Contracts: CollectionConfig = {
  slug: "contracts",
  labels: { singular: "Contract", plural: "Contracts" },
  defaultSort: "-updatedAt",
  lockDocuments: false,
  hooks: {
    afterChange: [publishContractLifecycleHook, publishContractRevenueHook],
  },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "client", "status", "contractType", "signedAt", "updatedAt"],
    group: PAYLOAD_GROUPS.kxdOs,
    description: "Executive contracts — workspace: /admin/operations/client-command/[id]?tab=contracts",
  },
  access: {
    read: isAuthenticated,
    create: isAuthenticated,
    update: isAuthenticated,
    delete: isAuthenticated,
  },
  fields: [
    {
      name: "client",
      type: "relationship",
      relationTo: "clients",
      required: true,
      admin: { position: "sidebar" },
    },
    {
      name: "proposal",
      type: "relationship",
      relationTo: "proposals",
      label: "Source Proposal",
      admin: { position: "sidebar" },
    },
    {
      name: "template",
      type: "relationship",
      relationTo: "contract-templates" as "clients",
      label: "Template",
      admin: { position: "sidebar" },
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "draft",
      options: [...STATUSES],
      admin: { position: "sidebar" },
    },
    {
      name: "contractType",
      type: "select",
      required: true,
      defaultValue: "service-agreement",
      options: [...CONTRACT_TYPES],
      admin: { position: "sidebar" },
    },
    { name: "title", type: "text", required: true },
    { name: "publicTitle", type: "text", label: "Public Title" },
    { name: "body", type: "textarea", label: "Contract Body" },
    { name: "terms", type: "textarea" },
    { name: "executiveNotes", type: "textarea", label: "Executive Notes (private)" },
    {
      name: "monthlyAmount",
      type: "number",
      label: "Monthly Amount ($)",
    },
    {
      name: "projectAmount",
      type: "number",
      label: "Project Amount ($)",
    },
    {
      name: "startDate",
      type: "date",
      label: "Start Date",
      admin: { date: { pickerAppearance: "dayAndTime" } },
    },
    {
      name: "serviceEndDate",
      type: "date",
      label: "Service End Date",
      admin: {
        date: { pickerAppearance: "dayAndTime" },
        description: "Service period end for Direct Agreements. Prefer over expiresAt when both set.",
      },
    },
    {
      name: "agreementSource",
      type: "select",
      label: "Agreement Source",
      defaultValue: "proposal",
      options: [
        { label: "Proposal", value: "proposal" },
        { label: "Direct Agreement", value: "direct-agreement" },
        {
          label: "Strategic Master Agreement",
          value: "strategic-master-agreement",
        },
      ],
      admin: {
        position: "sidebar",
        description:
          "How this engagement began. Direct Agreement never creates or implies a proposal.",
      },
    },
    {
      name: "directAgreementTerms",
      type: "json",
      label: "Direct Agreement Terms",
      admin: {
        description:
          "Structured commercial terms for Direct Agreements. Source of truth for payment-term derivation — do not hand-edit lifecycle JSON.",
      },
    },
    {
      name: "sentAt",
      type: "date",
      admin: { date: { pickerAppearance: "dayAndTime" }, position: "sidebar" },
    },
    {
      name: "viewedAt",
      type: "date",
      admin: { date: { pickerAppearance: "dayAndTime" }, position: "sidebar" },
    },
    {
      name: "signedAt",
      type: "date",
      admin: { date: { pickerAppearance: "dayAndTime" }, position: "sidebar" },
    },
    {
      name: "expiresAt",
      type: "date",
      admin: { date: { pickerAppearance: "dayAndTime" }, position: "sidebar" },
    },
    {
      name: "publicToken",
      type: "text",
      unique: true,
      admin: { readOnly: true, position: "sidebar" },
    },
    { name: "signerName", type: "text", label: "Signer Name" },
    { name: "signerEmail", type: "email", label: "Signer Email" },
    { name: "signerTitle", type: "text", label: "Signer Title" },
    {
      name: "esignProvider",
      type: "text",
      label: "E-Sign Provider",
      admin: { description: "Future-ready — DocuSign, HelloSign, etc." },
    },
    {
      name: "esignEnvelopeId",
      type: "text",
      label: "E-Sign Envelope ID",
    },
    {
      name: "relatedProject",
      type: "relationship",
      relationTo: "client-projects",
      label: "Related Project",
    },
    {
      name: "relatedRetainer",
      type: "relationship",
      relationTo: "retainers",
      label: "Related Retainer",
    },
    {
      name: "contractDraftSnapshot",
      type: "json",
      label: "Contract Draft Snapshot",
      admin: {
        description:
          "Structured draft generated from an accepted proposal. Internal review required before sharing.",
      },
    },
    {
      name: "legalProvisions",
      type: "json",
      label: "Legal Provisions (Draft)",
      admin: {
        description:
          "Operational draft fields only — not attorney-approved. Review before signature use.",
      },
    },
    {
      name: "executedSnapshot",
      type: "json",
      label: "Executed Snapshot",
      admin: {
        readOnly: true,
        description: "Immutable executed document snapshot when available.",
      },
    },
    {
      name: "lifecyclePackage",
      type: "json",
      label: "Lifecycle Package",
      admin: {
        description:
          "Structured payment terms, dual-signature evidence, billing plan, local delivery previews, and audit events. Operator workspace: /admin/sales/contracts/[id]",
      },
    },
    {
      name: "signingTokenHash",
      type: "text",
      label: "Signing Token Hash",
      index: true,
      admin: {
        description: "Hashed client signing token — raw token never stored at rest.",
        position: "sidebar",
      },
    },
  ],
};
