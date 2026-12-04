import { ProductStaffSalesWorkspace } from "@/components/admin/product/staff/ProductStaffSalesWorkspace";
import { StaffSalesScreen } from "@/components/admin/operations/staff/StaffSalesScreen";
import { StaffSalesFlagshipWorkspace } from "@/components/admin/operations/staff/StaffSalesFlagshipWorkspace";
import { isProductExperienceActive } from "@/lib/design-system/product-experience-active";
import { shouldRenderStaffSalesFlagship } from "@/lib/design-system/staff-flagship-server";
import { loadStaffSalesList } from "@/lib/staff/sales";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";

export const dynamic = "force-dynamic";

export default async function StaffSalesPage({
  searchParams,
}: {
  searchParams: Promise<{ experience?: string }>;
}) {
  const params = await searchParams;
  const gate = await requireStaffSalesPage("/admin/operations/staff/sales");
  const data = await loadStaffSalesList(gate.actor);
  if (await isProductExperienceActive()) {
    return <ProductStaffSalesWorkspace data={data} />;
  }
  const flagshipOn = await shouldRenderStaffSalesFlagship(params.experience);

  if (flagshipOn) {
    return <StaffSalesFlagshipWorkspace data={data} />;
  }

  return <StaffSalesScreen data={data} />;
}