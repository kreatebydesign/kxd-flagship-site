import { redirect } from "next/navigation";
import { staffActorFromUser } from "@/lib/staff/actor";
import { requireStaffAwarePage } from "@/lib/staff/guard";
import { StaffSalesRelationshipsScreen } from "@/components/admin/operations/staff/StaffSalesRelationshipsScreen";
import { loadStaffSalesList } from "@/lib/staff/sales";

export const dynamic = "force-dynamic";

export default async function StaffSalesRelationshipsPage() {
  const user = await requireStaffAwarePage("/admin/operations/staff/sales/relationships");
  const actor = staffActorFromUser(user);
  if (!actor) redirect("/admin/operations/staff");
  if (actor.staffRole !== "client_development_specialist") {
    redirect("/admin/operations/staff/sales");
  }
  const data = await loadStaffSalesList(actor);
  return <StaffSalesRelationshipsScreen data={data} />;
}