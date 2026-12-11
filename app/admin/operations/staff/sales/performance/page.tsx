import { StaffSalesFlagshipPerformance } from "@/components/admin/operations/staff/StaffSalesFlagshipPerformance";
import { StaffSalesPerformanceScreen } from "@/components/admin/operations/staff/StaffSalesPerformanceScreen";
import { loadStaffSalesList } from "@/lib/staff/sales";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";
import { shouldRenderStaffSalesFlagship } from "@/lib/design-system/staff-flagship-server";
import {
  loadActiveTeamSalesScoreboard,
  loadStaffPerformanceRollup,
} from "@/lib/sales-intelligence/performance/ledger";

export const dynamic = "force-dynamic";

export default async function StaffSalesPerformancePage({
  searchParams,
}: {
  searchParams: Promise<{ experience?: string }>;
}) {
  const params = await searchParams;
  const gate = await requireStaffSalesPage("/admin/operations/staff/sales/performance");
  const data = await loadStaffSalesList(gate.actor);
  const [rollup, teamScoreboard] = await Promise.all([
    loadStaffPerformanceRollup(gate.actor.userId),
    loadActiveTeamSalesScoreboard(),
  ]);

  if (await shouldRenderStaffSalesFlagship(params.experience)) {
    return (
      <StaffSalesFlagshipPerformance data={data} rollup={rollup} teamScoreboard={teamScoreboard} />
    );
  }

  return <StaffSalesPerformanceScreen rollup={rollup} teamScoreboard={teamScoreboard} />;
}