import { NextResponse } from "next/server";
import { requireStaffCapabilityApi } from "@/lib/staff/guard";
import { fixtureFounderAvailabilitySlots } from "@/lib/sales-intelligence/scheduling/staff-booking";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const gated = await requireStaffCapabilityApi("staff.sales.read");
  if (gated instanceof NextResponse) return gated;

  return NextResponse.json({
    success: true,
    slots: fixtureFounderAvailabilitySlots(),
    mode: process.env.KXD_SALES_BOOKING_LIVE === "1" ? "live" : "simulated",
  });
}