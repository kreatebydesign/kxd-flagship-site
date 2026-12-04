import { StaffSalesMeetingsScreen } from "@/components/admin/operations/staff/StaffSalesMeetingsScreen";

export const dynamic = "force-dynamic";

export default async function StaffSalesMeetingsPage({
  searchParams,
}: {
  searchParams: Promise<{ prospect?: string }>;
}) {
  const params = await searchParams;
  const raw = params.prospect?.trim();
  const initialProspectId =
    raw && /^\d+$/.test(raw) ? Number(raw) : null;
  return <StaffSalesMeetingsScreen initialProspectId={initialProspectId} />;
}