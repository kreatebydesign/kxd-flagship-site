import { redirect } from "next/navigation";
import { StaffSalesDetailScreen } from "@/components/admin/operations/staff/StaffSalesDetailScreen";
import { loadStaffSalesDetail, loadStaffSalesList } from "@/lib/staff/sales";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";
import { shouldRenderStaffSalesFlagship } from "@/lib/design-system/staff-flagship-server";

export const dynamic = "force-dynamic";

export default async function StaffSalesDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ leadId: string }>;
  searchParams: Promise<{ experience?: string }>;
}) {
  const { leadId: raw } = await params;
  const sp = await searchParams;
  const leadId = Number(raw);
  if (!leadId) redirect("/admin/operations/staff/sales");

  const gate = await requireStaffSalesPage(`/admin/operations/staff/sales/${raw}`);
  const data = await loadStaffSalesDetail(gate.actor, leadId);
  if (!data) redirect("/admin/operations/staff/sales");

  const flagship = await shouldRenderStaffSalesFlagship(sp.experience);
  if (flagship) {
    const listData = await loadStaffSalesList(gate.actor);
    return <StaffSalesDetailScreen data={data} presentation="flagship" listData={listData} />;
  }

  return <StaffSalesDetailScreen data={data} />;
}