import { trustedLayoutReturnPath } from "@/lib/admin/trusted-layout-return-path";
import { StaffNavProvider } from "@/components/admin/operations/staff/StaffNavContext";
import { KxdProductAppShell } from "@/components/os/product/KxdProductAppShell";
import { KxdProductStaffAppShell } from "@/components/os/product/KxdProductStaffAppShell";
import { isProductExperienceActive } from "@/lib/design-system/product-experience-active";
import { staffActorFromUser } from "@/lib/staff/actor";
import { actorHasStaffCapability, requireStaffAwarePage } from "@/lib/staff";
import { resolveStaffSalesExperience } from "@/lib/staff/sales/experience";
import {
  resolveFounderProductNavActiveId,
  resolveStaffProductNavActiveId,
} from "@/lib/design-system/resolve-product-nav-active";
import { formatDisplayDate, resolveRequestTimezone } from "@/lib/platform/timezone";

const WORKSPACE_REVIEW_PATH = "/admin/operations/staff/oversight/workspace-review";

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

  const product = await isProductExperienceActive();
  const activeId = resolveStaffProductNavActiveId(pathname);
  const founderPreviewHub =
    pathname === WORKSPACE_REVIEW_PATH || pathname.startsWith(`${WORKSPACE_REVIEW_PATH}/`);
  const useFounderShellForPreview =
    product &&
    founderPreviewHub &&
    actor &&
    (actorHasStaffCapability(actor, "admin.preview-staff") ||
      actorHasStaffCapability(actor, "admin.full-operations"));

  if (useFounderShellForPreview) {
    const founderActiveId = resolveFounderProductNavActiveId("/admin/operations/staff");
    return <KxdProductAppShell activeId={founderActiveId}>{children}</KxdProductAppShell>;
  }

  if (product) {
    const timeZone = await resolveRequestTimezone();
    const dateDisplay = formatDisplayDate(new Date(), timeZone);
    return (
      <StaffNavProvider
        showSalesDevelopmentNav={showSalesDevelopmentNav}
        salesNavLabel={salesNavLabel}
      >
        <KxdProductStaffAppShell activeId={activeId} dateDisplay={dateDisplay}>
          {children}
        </KxdProductStaffAppShell>
      </StaffNavProvider>
    );
  }

  return (
    <StaffNavProvider
      showSalesDevelopmentNav={showSalesDevelopmentNav}
      salesNavLabel={salesNavLabel}
    >
      {children}
    </StaffNavProvider>
  );
}