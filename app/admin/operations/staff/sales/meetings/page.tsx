import { StaffSalesMeetingsScreen } from "@/components/admin/operations/staff/StaffSalesMeetingsScreen";
import { StaffSalesFlagshipMeetings } from "@/components/admin/operations/staff/StaffSalesFlagshipMeetings";
import { loadStaffSalesList } from "@/lib/staff/sales";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";
import { shouldRenderStaffSalesFlagship } from "@/lib/design-system/staff-flagship-server";

export const dynamic = "force-dynamic";

export default async function StaffSalesMeetingsPage({
  searchParams,
}: {
  searchParams: Promise<{ prospect?: string; experience?: string }>;
}) {
  const params = await searchParams;
  const raw = params.prospect?.trim();
  const initialProspectId = raw && /^\d+$/.test(raw) ? Number(raw) : null;
  const gate = await requireStaffSalesPage("/admin/operations/staff/sales/meetings");
  const data = await loadStaffSalesList(gate.actor);

  if (await shouldRenderStaffSalesFlagship(params.experience)) {
    return <StaffSalesFlagshipMeetings data={data} initialProspectId={initialProspectId} />;
  }

  return <StaffSalesMeetingsScreen initialProspectId={initialProspectId} />;
}