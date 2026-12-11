import { loadStaffSalesList } from "@/lib/staff/sales";
import { StaffSalesFollowUpsScreen } from "@/components/admin/operations/staff/StaffSalesFollowUpsScreen";
import { StaffSalesFlagshipFollowUps } from "@/components/admin/operations/staff/StaffSalesFlagshipFollowUps";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";
import { shouldRenderStaffSalesFlagship } from "@/lib/design-system/staff-flagship-server";

export const dynamic = "force-dynamic";

export default async function StaffSalesFollowUpsPage({
  searchParams,
}: {
  searchParams: Promise<{ experience?: string }>;
}) {
  const params = await searchParams;
  const gate = await requireStaffSalesPage("/admin/operations/staff/sales/follow-ups");
  const data = await loadStaffSalesList(gate.actor);
  if (await shouldRenderStaffSalesFlagship(params.experience)) {
    return <StaffSalesFlagshipFollowUps data={data} />;
  }
  return <StaffSalesFollowUpsScreen data={data} />;
}