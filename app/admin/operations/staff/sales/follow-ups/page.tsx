import { loadStaffSalesList } from "@/lib/staff/sales";
import { staffActorFromUser } from "@/lib/staff/actor";
import { requireStaffAwarePage } from "@/lib/staff/guard";
import { StaffSalesFollowUpsScreen } from "@/components/admin/operations/staff/StaffSalesFollowUpsScreen";

export const dynamic = "force-dynamic";

export default async function StaffSalesFollowUpsPage() {
  const user = await requireStaffAwarePage("/admin/operations/staff/sales/follow-ups");
  const actor = staffActorFromUser(user);
  if (!actor) return null;
  const data = await loadStaffSalesList(actor);
  return <StaffSalesFollowUpsScreen data={data} />;
}