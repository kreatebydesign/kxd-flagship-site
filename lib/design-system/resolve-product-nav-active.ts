import type { OperationsNavId } from "@/components/admin/operations/shared/operations-nav";

export function resolveFounderProductNavActiveId(pathname: string): OperationsNavId {
  if (pathname.startsWith("/admin/sales")) return "sales-pipeline";
  if (pathname.includes("/today")) return "today";
  if (pathname.includes("/focus")) return "focus";
  if (pathname.includes("/review")) return "review";
  if (pathname.includes("/clients")) return "clients";
  if (pathname.startsWith("/admin/work")) return "work";
  if (pathname.includes("/staff")) return "staff";
  if (pathname.includes("/accounts")) return "accounts";
  if (pathname.includes("/intelligence")) return "intelligence";
  if (pathname.includes("/integrations")) return "integrations";
  if (pathname.includes("/settings")) return "settings";
  if (pathname.includes("/training")) return "training";
  return "today";
}

export function resolveStaffProductNavActiveId(pathname: string): OperationsNavId {
  if (pathname.includes("/staff/sales")) return "staff-sales";
  if (pathname.includes("/my-work")) return "staff-my-work";
  if (pathname.includes("/my-clients")) return "staff-my-clients";
  if (pathname.includes("/time")) return "staff-time";
  if (pathname.includes("/documents")) return "staff-documents";
  if (pathname.startsWith("/admin/training")) return "training";
  return "staff";
}