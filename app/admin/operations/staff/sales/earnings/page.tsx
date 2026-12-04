import { StaffSalesEarningsScreen } from "@/components/admin/operations/staff/StaffSalesEarningsScreen";
import { loadStaffSalesEarningsView } from "@/lib/staff/sales/earnings-view";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";

export const dynamic = "force-dynamic";

export default async function StaffSalesEarningsPage() {
  const gate = await requireStaffSalesPage("/admin/operations/staff/sales/earnings");
  const view = await loadStaffSalesEarningsView(gate.actor);
  return <StaffSalesEarningsScreen initial={view} />;
}