import { ProductProposalsScreen } from "@/components/admin/product/commercial/ProductProposalsScreen";
import { ProposalsScreen } from "@/components/admin/sales/ProposalsScreen";
import { isProductExperienceActive } from "@/lib/design-system/product-experience-active";
import { getProposalsList } from "@/lib/sales/proposals";

export const dynamic = "force-dynamic";

export default async function SalesProposalsPage() {
  const proposals = await getProposalsList();
  if (await isProductExperienceActive()) {
    return <ProductProposalsScreen proposals={proposals} />;
  }
  return <ProposalsScreen proposals={proposals} />;
}
