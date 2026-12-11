import type { OperationsNavId } from "@/components/admin/operations/shared/operations-nav";

export type StaffProductNavItem = {
  id: OperationsNavId;
  label: string;
  href: string;
};

/**
 * Primary staff rail — capability-driven labels (no employee-specific hardcoding).
 */
export function buildStaffProductNav(input: {
  showSalesDevelopmentNav: boolean;
  salesNavLabel: string;
}): StaffProductNavItem[] {
  const items: StaffProductNavItem[] = [
    { id: "staff", label: "Today", href: "/admin/operations/staff" },
    { id: "staff-my-work", label: "My work", href: "/admin/operations/staff/my-work" },
    { id: "staff-my-clients", label: "My clients", href: "/admin/operations/staff/my-clients" },
  ];
  if (input.showSalesDevelopmentNav) {
    items.push({
      id: "staff-sales",
      label: input.salesNavLabel,
      href: "/admin/operations/staff/sales",
    });
  }
  items.push(
    { id: "staff-time", label: "Time", href: "/admin/operations/staff/time" },
    { id: "staff-documents", label: "Documents", href: "/admin/operations/staff/documents" },
    { id: "training", label: "Training", href: "/admin/training" },
  );
  return items;
}