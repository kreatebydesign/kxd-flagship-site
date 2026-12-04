import { StaffSalesFlagshipPerformance } from "@/components/admin/operations/staff/StaffSalesFlagshipPerformance";
import { StaffSalesPerformanceScreen } from "@/components/admin/operations/staff/StaffSalesPerformanceScreen";
import { loadStaffSalesList } from "@/lib/staff/sales";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";
import { shouldRenderStaffSalesFlagship } from "@/lib/design-system/staff-flagship-server";
import { loadStaffPerformanceRollup } from "@/lib/sales-intelligence/performance/ledger";

export const dynamic = "force-dynamic";

export default async function StaffSalesPerformancePage({
  searchParams,
}: {
  searchParams: Promise<{ experience?: string }>;
}) {
  const params = await searchParams;
  const gate = await requireStaffSalesPage("/admin/operations/staff/sales/performance");
  const data = await loadStaffSalesList(gate.actor);
  const rollup = await loadStaffPerformanceRollup(gate.actor.userId);

  if (await shouldRenderStaffSalesFlagship(params.experience)) {
    return <StaffSalesFlagshipPerformance data={data} rollup={rollup} />;
  }

  return <StaffSalesPerformanceScreen rollup={rollup} />;
}