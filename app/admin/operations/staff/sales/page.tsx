import { ProductStaffSalesWorkspace } from "@/components/admin/product/staff/ProductStaffSalesWorkspace";
import { StaffSalesScreen } from "@/components/admin/operations/staff/StaffSalesScreen";
import { StaffSalesFlagshipWorkspace } from "@/components/admin/operations/staff/StaffSalesFlagshipWorkspace";
import { isProductExperienceActive } from "@/lib/design-system/product-experience-active";
import { shouldRenderStaffSalesFlagship } from "@/lib/design-system/staff-flagship-server";
import { loadStaffSalesDetail, loadStaffSalesList } from "@/lib/staff/sales";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";

export const dynamic = "force-dynamic";

export default async function StaffSalesPage({
  searchParams,
}: {
  searchParams: Promise<{ experience?: string; focus?: string }>;
}) {
  const params = await searchParams;
  const gate = await requireStaffSalesPage("/admin/operations/staff/sales");
  const data = await loadStaffSalesList(gate.actor);
  const focusRaw = params.focus?.trim();
  const focusId = focusRaw && /^\d+$/.test(focusRaw) ? Number(focusRaw) : null;
  const focusDetail =
    focusId != null ? await loadStaffSalesDetail(gate.actor, focusId) : null;
  if (await isProductExperienceActive()) {
    return (
      <ProductStaffSalesWorkspace
        data={data}
        focusDetail={focusDetail}
      />
    );
  }
  const flagshipOn = await shouldRenderStaffSalesFlagship(params.experience);

  if (flagshipOn) {
    return <StaffSalesFlagshipWorkspace data={data} />;
  }

  return <StaffSalesScreen data={data} />;
}