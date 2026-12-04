import { StaffSalesExperienceProvider } from "@/components/admin/operations/staff/StaffSalesExperienceContext";
import { StaffSalesReviewChrome } from "@/components/admin/operations/staff/StaffSalesReviewChrome";
import { resolveStaffSalesExperience } from "@/lib/staff/sales/experience";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";
import { isProductExperienceActive } from "@/lib/design-system/product-experience-active";
import { FlagshipPreviewBootstrap } from "@/components/os/flagship/FlagshipPreviewBootstrap";
import "../../../../../design-system/os/flagship/index.css";

export const dynamic = "force-dynamic";

export default async function StaffSalesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const gate = await requireStaffSalesPage("/admin/operations/staff/sales");
  const experience = resolveStaffSalesExperience(gate.actor);
  const product = await isProductExperienceActive();

  return (
    <StaffSalesExperienceProvider experience={experience}>
      {!product ? <FlagshipPreviewBootstrap /> : null}
      {!product ? (
        <StaffSalesReviewChrome
          devReviewMode={process.env.KXD_SALES_DEV_ISOLATED === "1"}
          isPreviewReadOnly={gate.isPreviewReadOnly}
          previewLabel={gate.preview?.staffLabel ?? null}
        />
      ) : null}
      {children}
    </StaffSalesExperienceProvider>
  );
}