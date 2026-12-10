import type { StaffActor, StaffRoleId } from "../types";
import { staffRoleTitle } from "../permissions";

export type StaffSalesNavItem = {
  id: string;
  label: string;
  href: string;
  /** False when module is not yet operational — hide from primary nav */
  enabled: boolean;
};

export type StaffSalesExperience = {
  staffRole: StaffRoleId;
  roleTitle: string;
  workspaceTitle: string;
  department: string;
  welcomeLine: string;
  heroLead: string;
  shellNavLabel: string;
  nav: StaffSalesNavItem[];
};

function firstName(displayName: string): string {
  const part = displayName.trim().split(/\s+/)[0];
  return part || "there";
}

const BASE_NAV: StaffSalesNavItem[] = [
  {
    id: "overview",
    label: "Overview",
    href: "/admin/operations/staff/sales",
    enabled: true,
  },
  {
    id: "follow-ups",
    label: "Follow-ups",
    href: "/admin/operations/staff/sales/follow-ups",
    enabled: true,
  },
  {
    id: "meetings",
    label: "Meetings",
    href: "/admin/operations/staff/sales/meetings",
    enabled: true,
  },
  {
    id: "club",
    label: "Sales Club",
    href: "/admin/operations/staff/sales/club",
    enabled: true,
  },
  {
    id: "performance",
    label: "Team performance",
    href: "/admin/operations/staff/sales/performance",
    enabled: true,
  },
  {
    id: "earnings",
    label: "My earnings",
    href: "/admin/operations/staff/sales/earnings",
    enabled: true,
  },
  {
    id: "resources",
    label: "Sales resources",
    href: "/admin/operations/staff/sales/resources",
    enabled: true,
  },
];

export function resolveStaffSalesExperience(actor: StaffActor): StaffSalesExperience {
  const name = firstName(actor.displayName);
  const roleTitle = staffRoleTitle(actor.staffRole);

  if (actor.staffRole === "business_development_coordinator") {
    return {
      staffRole: actor.staffRole,
      roleTitle: "Business Development Coordinator",
      workspaceTitle: "Business Development",
      department: "Sales & Client Development",
      welcomeLine: `Welcome, ${name}`,
      heroLead:
        "Assigned opportunities, outreach, and meetings — communication-first. Technical research and pricing stay with Tyler and Matt.",
      shellNavLabel: "Coordination",
      nav: BASE_NAV,
    };
  }

  if (actor.staffRole === "client_development_specialist") {
    return {
      staffRole: actor.staffRole,
      roleTitle: "Client Development Specialist",
      workspaceTitle: "Client Development",
      department: "Sales & Client Development",
      welcomeLine: `Welcome, ${name}`,
      heroLead:
        "Relationships, introductions, and qualified meetings — scoped to your assignments. Pricing and closing stay with Matt.",
      shellNavLabel: "Client development",
      nav: [
        {
          id: "relationships",
          label: "Relationships",
          href: "/admin/operations/staff/sales/relationships",
          enabled: true,
        },
        ...BASE_NAV,
      ],
    };
  }

  return {
    staffRole: actor.staffRole,
    roleTitle,
    workspaceTitle: "Business Development",
    department: "Sales & Client Development",
    welcomeLine: `Welcome, ${name}`,
    heroLead:
      "Your prospects, outreach, and follow-ups — scoped to you. Pricing, proposals, and closing stay with Matt.",
    shellNavLabel: "Business development",
    nav: BASE_NAV,
  };
}