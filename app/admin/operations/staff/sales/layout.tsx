import "../../../../../design-system/os/flagship/index.css";
import { FlagshipPreviewBootstrap } from "@/components/os/flagship/FlagshipPreviewBootstrap";
import { StaffSalesExperienceProvider } from "@/components/admin/operations/staff/StaffSalesExperienceContext";
import { StaffSalesReviewChrome } from "@/components/admin/operations/staff/StaffSalesReviewChrome";
import { resolveStaffSalesExperience } from "@/lib/staff/sales/experience";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";

export const dynamic = "force-dynamic";

export default async function StaffSalesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const gate = await requireStaffSalesPage("/admin/operations/staff/sales");
  const experience = resolveStaffSalesExperience(gate.actor);

  return (
    <StaffSalesExperienceProvider experience={experience}>
      <FlagshipPreviewBootstrap />
      <StaffSalesReviewChrome
        devReviewMode={process.env.KXD_SALES_DEV_ISOLATED === "1"}
        isPreviewReadOnly={gate.isPreviewReadOnly}
        previewLabel={gate.preview?.staffLabel ?? null}
      />
      {children}
    </StaffSalesExperienceProvider>
  );
}