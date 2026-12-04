import { redirect } from "next/navigation";
import { StaffSalesRelationshipsScreen } from "@/components/admin/operations/staff/StaffSalesRelationshipsScreen";
import { loadStaffSalesList } from "@/lib/staff/sales";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";

export const dynamic = "force-dynamic";

export default async function StaffSalesRelationshipsPage() {
  const gate = await requireStaffSalesPage("/admin/operations/staff/sales/relationships");
  if (gate.actor.staffRole !== "client_development_specialist") {
    redirect("/admin/operations/staff/sales");
  }
  const data = await loadStaffSalesList(gate.actor);
  return <StaffSalesRelationshipsScreen data={data} />;
}