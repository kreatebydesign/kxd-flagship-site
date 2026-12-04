import { StaffSalesExperienceProvider } from "@/components/admin/operations/staff/StaffSalesExperienceContext";
import { staffActorFromUser } from "@/lib/staff/actor";
import {
  actorHasStaffCapability,
  requireStaffAwarePage,
  STAFF_HOME_PATH,
} from "@/lib/staff";
import { redirect } from "next/navigation";
import { resolveStaffSalesExperience } from "@/lib/staff/sales/experience";
import { isRestrictedStaff } from "@/lib/staff/permissions";

export const dynamic = "force-dynamic";

export default async function StaffSalesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireStaffAwarePage("/admin/operations/staff/sales");
  const actor = staffActorFromUser(user);
  if (!actor || !isRestrictedStaff(actor)) {
    redirect("/admin/sales");
  }
  if (!actorHasStaffCapability(actor, "staff.sales.read")) {
    redirect(STAFF_HOME_PATH);
  }

  const experience = resolveStaffSalesExperience(actor);

  return (
    <StaffSalesExperienceProvider experience={experience}>{children}</StaffSalesExperienceProvider>
  );
}