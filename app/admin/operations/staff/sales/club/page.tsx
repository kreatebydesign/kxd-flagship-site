import { StaffSalesClubScreen } from "@/components/admin/operations/staff/StaffSalesClubScreen";
import { StaffSalesFlagshipClub } from "@/components/admin/operations/staff/StaffSalesFlagshipClub";
import { shouldRenderStaffSalesFlagship } from "@/lib/design-system/staff-flagship-server";
import { loadStaffSalesClubView } from "@/lib/sales-club/load-club-view";
import { loadStaffSalesList } from "@/lib/staff/sales";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";

export const dynamic = "force-dynamic";

export default async function StaffSalesClubPage({
  searchParams,
}: {
  searchParams: Promise<{ experience?: string }>;
}) {
  const params = await searchParams;
  const gate = await requireStaffSalesPage("/admin/operations/staff/sales/club");
  const [data, view] = await Promise.all([
    loadStaffSalesList(gate.actor),
    loadStaffSalesClubView(gate.actor.userId),
  ]);

  if (await shouldRenderStaffSalesFlagship(params.experience)) {
    return <StaffSalesFlagshipClub data={data} view={view} />;
  }

  return <StaffSalesClubScreen view={view} />;
}