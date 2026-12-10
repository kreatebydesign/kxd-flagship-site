/**
 * /admin/operations/today — Today (sole founder home)
 */

import { ExecutiveTodayScreen } from "@/components/admin/executive-today";
import { FounderHybridTodayScreen } from "@/components/admin/founder-hybrid/FounderHybridTodayScreen";
import { FounderTodayProductScreen } from "@/components/admin/product/FounderTodayProductScreen";
import { OperationsShell } from "@/components/admin/operations/shared/OperationsShell";
import { FOUNDER_HYBRID_SHELL_ENABLED } from "@/lib/admin/founder-hybrid/flags";
import { isProductExperienceActive } from "@/lib/design-system/product-experience-active";
import { requireStaffAwarePage } from "@/lib/staff/guard";
import { actorHasStaffCapability, staffActorFromUser } from "@/lib/staff";
import { loadExecutiveToday } from "@/lib/executive-today";
import { loadTodayPayrollPulse } from "@/lib/staff-pay/today-payroll-pulse";

export const dynamic = "force-dynamic";

export default async function ExecutiveTodayPage() {
  const user = await requireStaffAwarePage("/admin/operations/today");
  const actor = staffActorFromUser(user);
  const canReviewPayroll = actor
    ? actorHasStaffCapability(actor, "admin.payroll.review")
    : false;

  const [data, payrollPulse] = await Promise.all([
    loadExecutiveToday({
      displayName: typeof user.displayName === "string" ? user.displayName : null,
      email: typeof user.email === "string" ? user.email : null,
    }),
    canReviewPayroll ? loadTodayPayrollPulse() : Promise.resolve(null),
  ]);

  if (await isProductExperienceActive()) {
    return <FounderTodayProductScreen data={data} payrollPulse={payrollPulse} />;
  }

  if (FOUNDER_HYBRID_SHELL_ENABLED) {
    return (
      <OperationsShell activeId="today" dateDisplay={data.dateDisplay} showQuickActions={false}>
        <FounderHybridTodayScreen data={data} payrollPulse={payrollPulse} />
      </OperationsShell>
    );
  }

  return <ExecutiveTodayScreen data={data} />;
}