import { StaffSalesEarningsScreen } from "@/components/admin/operations/staff/StaffSalesEarningsScreen";
import { StaffSalesFlagshipEarnings } from "@/components/admin/operations/staff/StaffSalesFlagshipEarnings";
import { loadStaffSalesEarningsView } from "@/lib/staff/sales/earnings-view";
import { loadStaffSalesList } from "@/lib/staff/sales";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";
import { shouldRenderStaffSalesFlagship } from "@/lib/design-system/staff-flagship-server";

export const dynamic = "force-dynamic";

export default async function StaffSalesEarningsPage({
  searchParams,
}: {
  searchParams: Promise<{ experience?: string }>;
}) {
  const params = await searchParams;
  const gate = await requireStaffSalesPage("/admin/operations/staff/sales/earnings");
  const view = await loadStaffSalesEarningsView(gate.actor);
  if (await shouldRenderStaffSalesFlagship(params.experience)) {
    const data = await loadStaffSalesList(gate.actor);
    return <StaffSalesFlagshipEarnings data={data} initial={view} />;
  }
  return <StaffSalesEarningsScreen initial={view} />;
}