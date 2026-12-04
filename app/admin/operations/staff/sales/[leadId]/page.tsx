import { redirect } from "next/navigation";
import { StaffSalesDetailScreen } from "@/components/admin/operations/staff/StaffSalesDetailScreen";
import { loadStaffSalesDetail } from "@/lib/staff/sales";
import { requireStaffSalesPage } from "@/lib/staff/sales/page-gate";

export const dynamic = "force-dynamic";

export default async function StaffSalesDetailPage({
  params,
}: {
  params: Promise<{ leadId: string }>;
}) {
  const { leadId: raw } = await params;
  const leadId = Number(raw);
  if (!leadId) redirect("/admin/operations/staff/sales");

  const gate = await requireStaffSalesPage(`/admin/operations/staff/sales/${raw}`);
  const data = await loadStaffSalesDetail(gate.actor, leadId);
  if (!data) redirect("/admin/operations/staff/sales");

  return <StaffSalesDetailScreen data={data} />;
}