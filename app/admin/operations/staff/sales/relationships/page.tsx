import { redirect } from "next/navigation";
import { StaffSalesRelationshipsScreen } from "@/components/admin/operations/staff/StaffSalesRelationshipsScreen";
import { StaffSalesFlagshipRelationships } from "@/components/admin/operations/staff/StaffSalesFlagshipRelationships";
import { loadStaffSalesList } from "@/lib/staff/sales";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";
import { shouldRenderStaffSalesFlagship } from "@/lib/design-system/staff-flagship-server";

export const dynamic = "force-dynamic";

export default async function StaffSalesRelationshipsPage({
  searchParams,
}: {
  searchParams: Promise<{ experience?: string }>;
}) {
  const params = await searchParams;
  const gate = await requireStaffSalesPage("/admin/operations/staff/sales/relationships");
  if (gate.actor.staffRole !== "client_development_specialist") {
    redirect("/admin/operations/staff/sales");
  }
  const data = await loadStaffSalesList(gate.actor);
  if (await shouldRenderStaffSalesFlagship(params.experience)) {
    return <StaffSalesFlagshipRelationships data={data} />;
  }
  return <StaffSalesRelationshipsScreen data={data} />;
}