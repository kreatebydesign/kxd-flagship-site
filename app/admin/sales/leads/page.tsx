import { ProductLeadsScreen } from "@/components/admin/product/commercial/ProductLeadsScreen";
import { LeadsScreen } from "@/components/admin/sales/LeadsScreen";
import { isProductExperienceActive } from "@/lib/design-system/product-experience-active";
import { getLeadsList } from "@/lib/sales/pipeline";

export const dynamic = "force-dynamic";

export default async function SalesLeadsPage() {
  const leads = await getLeadsList();
  if (await isProductExperienceActive()) {
    return <ProductLeadsScreen leads={leads} />;
  }
  return <LeadsScreen leads={leads} />;
}
