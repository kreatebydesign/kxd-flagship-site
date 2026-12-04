import { StaffSalesScreen } from "@/components/admin/operations/staff/StaffSalesScreen";
import { StaffSalesFlagshipWorkspace } from "@/components/admin/operations/staff/StaffSalesFlagshipWorkspace";
import { loadStaffSalesList } from "@/lib/staff/sales";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";
import { shouldRenderStaffSalesFlagship } from "@/lib/design-system/staff-flagship-server";

export const dynamic = "force-dynamic";

export default async function StaffSalesPage({
  searchParams,
}: {
  searchParams: Promise<{ experience?: string }>;
}) {
  const params = await searchParams;
  const gate = await requireStaffSalesPage("/admin/operations/staff/sales");
  const data = await loadStaffSalesList(gate.actor);
  const flagshipOn = await shouldRenderStaffSalesFlagship(params.experience);

  if (flagshipOn) {
    return <StaffSalesFlagshipWorkspace data={data} />;
  }

  return <StaffSalesScreen data={data} />;
}