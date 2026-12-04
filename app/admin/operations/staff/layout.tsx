import { trustedLayoutReturnPath } from "@/lib/admin/trusted-layout-return-path";
import { StaffNavProvider } from "@/components/admin/operations/staff/StaffNavContext";
import { staffActorFromUser } from "@/lib/staff/actor";
import { actorHasStaffCapability, requireStaffAwarePage } from "@/lib/staff";
import { resolveStaffSalesExperience } from "@/lib/staff/sales/experience";

export const dynamic = "force-dynamic";

const STAFF_LAYOUT_FALLBACK = "/admin/operations/staff";

export default async function StaffOperationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { resolveRequestPathname } = await import("@/lib/staff/guard");
  const pathname = (await resolveRequestPathname("")).trim();
  const returnPath = trustedLayoutReturnPath(
    pathname,
    STAFF_LAYOUT_FALLBACK,
    STAFF_LAYOUT_FALLBACK,
  );
  const user = await requireStaffAwarePage(returnPath);
  const actor = staffActorFromUser(user);
  const showSalesDevelopmentNav = Boolean(
    actor && actorHasStaffCapability(actor, "staff.sales.read"),
  );
  const salesNavLabel = actor
    ? resolveStaffSalesExperience(actor).shellNavLabel
    : "Sales";

  return (
    <StaffNavProvider
      showSalesDevelopmentNav={showSalesDevelopmentNav}
      salesNavLabel={salesNavLabel}
    >
      {children}
    </StaffNavProvider>
  );
}
