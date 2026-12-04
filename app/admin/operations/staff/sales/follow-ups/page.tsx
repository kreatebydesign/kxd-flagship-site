import { loadStaffSalesList } from "@/lib/staff/sales";
import { StaffSalesFollowUpsScreen } from "@/components/admin/operations/staff/StaffSalesFollowUpsScreen";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";

export const dynamic = "force-dynamic";

export default async function StaffSalesFollowUpsPage() {
  const gate = await requireStaffSalesPage("/admin/operations/staff/sales/follow-ups");
  const data = await loadStaffSalesList(gate.actor);
  return <StaffSalesFollowUpsScreen data={data} />;
}