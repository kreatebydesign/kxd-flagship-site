import { NextResponse } from "next/server";
import { requireStaffCapabilityApi } from "@/lib/staff/guard";
import { loadFounderAvailabilityForStaff } from "@/lib/sales-intelligence/scheduling/founder-availability";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const gated = await requireStaffCapabilityApi("staff.sales.read");
  if (gated instanceof NextResponse) return gated;

  const { slots, mode } = await loadFounderAvailabilityForStaff();
  return NextResponse.json({
    success: true,
    slots,
    mode: mode === "google" ? "live" : "practice",
  });
}