/**
 * /admin/operations/staff/oversight — Matt administrator oversight
 */

import { redirect } from "next/navigation";
import { StaffOversightScreen } from "@/components/admin/operations/staff";
import {
  STAFF_HOME_PATH,
  actorHasStaffCapability,
  loadStaffOversight,
  requireStaffAwarePage,
  staffActorFromUser,
} from "@/lib/staff";
import { loadPayrollFounderWorkspace } from "@/lib/staff-pay/payroll-founder-workspace";

export const dynamic = "force-dynamic";

export default async function StaffOversightPage() {
  const user = await requireStaffAwarePage("/admin/operations/staff/oversight");
  const actor = staffActorFromUser(user);

  if (!actor || !actorHasStaffCapability(actor, "admin.oversight")) {
    redirect(STAFF_HOME_PATH);
  }

  const canCorrectStaffTime = actorHasStaffCapability(actor, "admin.time.correct");
  const canReviewPayroll = actorHasStaffCapability(actor, "admin.payroll.review");

  const [data, payrollWorkspace] = await Promise.all([
    loadStaffOversight(),
    canReviewPayroll ? loadPayrollFounderWorkspace() : Promise.resolve(null),
  ]);

  return (
    <StaffOversightScreen
      data={data}
      canCorrectStaffTime={canCorrectStaffTime}
      canReviewPayroll={canReviewPayroll}
      payrollWorkspace={payrollWorkspace}
    />
  );
}
