import { StaffSalesScreen } from "@/components/admin/operations/staff/StaffSalesScreen";
import { loadStaffSalesList } from "@/lib/staff/sales";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";

export const dynamic = "force-dynamic";

export default async function StaffSalesPage() {
  const gate = await requireStaffSalesPage("/admin/operations/staff/sales");
  const data = await loadStaffSalesList(gate.actor);
  return <StaffSalesScreen data={data} />;
}