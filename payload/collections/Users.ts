import type { CollectionConfig } from "payload";
import {
  canEnterPayloadAdminPanel,
  isRestrictedStaffPayloadUser,
  isStudioPayloadOperator,
} from "../access/index.ts";
import { PAYLOAD_GROUPS } from "../admin/groups.ts";

export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Admin user", plural: "Admin users" },
  admin: {
    useAsTitle: "email",
    group: PAYLOAD_GROUPS.system,
    description: "KXD team access for Payload admin and future KXD OS integrations.",
  },
  auth: {
    /**
     * Operator OS sessions often span multi-step commercial workflows
     * (sign → prepare link). Payload's 2h default expired mid-flow and
     * caused false "Unauthorized" on later steps while the open page still
     * showed prior success. Authorization rules are unchanged.
     */
    tokenExpiration: 60 * 60 * 8,
  },
  access: {
    /**
     * Panel entry for the auth collection — any authenticated `users` session.
     * Restricted staff must pass this check after login so the Payload route
     * tree can run and immediately redirect them to Staff Welcome/Home.
     * Deny-by-default collection/global data access remains via
     * `isStudioPayloadOperator` (not this gate).
     */
    admin: ({ req: { user } }) => canEnterPayloadAdminPanel(user),
    read: ({ req: { user } }) => {
      if (!user) return false;
      // Restricted staff may only read their own user record (session / me).
      if (isRestrictedStaffPayloadUser(user)) {
        return { id: { equals: user.id } };
      }
      return isStudioPayloadOperator(user);
    },
    create: ({ req: { user } }) => isStudioPayloadOperator(user),
    update: ({ req: { user } }) => isStudioPayloadOperator(user),
    delete: ({ req: { user } }) => isStudioPayloadOperator(user),
  },
  fields: [
    {
      name: "displayName",
      type: "text",
      label: "Display name",
    },
    {
      name: "role",
      type: "select",
      defaultValue: "editor",
      options: [
        { label: "Admin", value: "admin" },
        { label: "Editor", value: "editor" },
      ],
      admin: {
        position: "sidebar",
        description: "Payload access class. Admin retains full studio authority.",
      },
    },
    {
      name: "staffRole",
      type: "select",
      defaultValue: "none",
      options: [
        { label: "None (no staff home — admin operators only)", value: "none" },
        { label: "Operations Coordinator (HR/Admin Assistant)", value: "operations_coordinator" },
        {
          label: "Executive Operations Coordinator",
          value: "executive_operations_coordinator",
        },
        { label: "Operations Manager", value: "operations_manager" },
        {
          label: "Business Development & Digital Specialist",
          value: "business_development_specialist",
        },
        {
          label: "Client Development Specialist",
          value: "client_development_specialist",
        },
        {
          label: "Business Development Coordinator",
          value: "business_development_coordinator",
        },
      ],
      admin: {
        position: "sidebar",
        description:
          "Role-driven staff experience. Restricted staff land on Staff Home with deny-by-default permissions.",
      },
    },
    {
      name: "staffOnboardingCompletedAt",
      type: "date",
      admin: {
        position: "sidebar",
        description: "Set when the staff first-login welcome is completed.",
        date: { pickerAppearance: "dayAndTime" },
      },
    },
  ],
};
