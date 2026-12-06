import { notFound } from "next/navigation";
import { SalesLeadDetailScreen } from "@/components/admin/sales/SalesLeadDetailScreen";
import { loadSalesLeadDetail } from "@/lib/sales/load-lead-detail";

export const dynamic = "force-dynamic";

export default async function SalesLeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: idParam } = await params;
  const id = Number(idParam);
  const lead = await loadSalesLeadDetail(id);
  if (!lead) notFound();
  return <SalesLeadDetailScreen lead={lead} />;
}