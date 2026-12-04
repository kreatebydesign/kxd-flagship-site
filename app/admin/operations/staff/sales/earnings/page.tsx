import { redirect } from "next/navigation";
import { StaffSalesEarningsScreen } from "@/components/admin/operations/staff/StaffSalesEarningsScreen";
import { staffActorFromUser } from "@/lib/staff/actor";
import {
  actorHasStaffCapability,
  isRestrictedStaff,
  requireStaffAwarePage,
  STAFF_HOME_PATH,
} from "@/lib/staff";
import { loadStaffSalesEarningsView } from "@/lib/staff/sales/earnings-view";

export const dynamic = "force-dynamic";

export default async function StaffSalesEarningsPage() {
  const user = await requireStaffAwarePage("/admin/operations/staff/sales/earnings");
  const actor = staffActorFromUser(user);
  if (!actor || !isRestrictedStaff(actor)) {
    redirect("/admin/sales");
  }
  if (!actorHasStaffCapability(actor, "staff.sales.read")) {
    redirect(STAFF_HOME_PATH);
  }
  const view = await loadStaffSalesEarningsView(actor);
  return <StaffSalesEarningsScreen initial={view} />;
}