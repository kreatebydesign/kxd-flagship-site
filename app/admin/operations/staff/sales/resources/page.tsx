import { StaffSalesFlagshipResources } from "@/components/admin/operations/staff/StaffSalesFlagshipResources";
import { StaffSalesResourcesScreen } from "@/components/admin/operations/staff/StaffSalesResourcesScreen";
import { loadStaffSalesList } from "@/lib/staff/sales";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";
import { shouldRenderStaffSalesFlagship } from "@/lib/design-system/staff-flagship-server";

export const dynamic = "force-dynamic";

export default async function StaffSalesResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ experience?: string }>;
}) {
  const params = await searchParams;
  const gate = await requireStaffSalesPage("/admin/operations/staff/sales/resources");
  const data = await loadStaffSalesList(gate.actor);

  if (await shouldRenderStaffSalesFlagship(params.experience)) {
    return <StaffSalesFlagshipResources data={data} />;
  }

  return <StaffSalesResourcesScreen />;
}