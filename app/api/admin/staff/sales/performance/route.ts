import { NextResponse } from "next/server";
import { requireStaffCapabilityApi } from "@/lib/staff/guard";
import {
  loadStaffPerformanceRollup,
  loadTeamLeaderboard,
} from "@/lib/sales-intelligence/performance/ledger";
import { SCOREBOARD_POINT_CATALOG } from "@/lib/sales-intelligence/performance/catalog";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const gated = await requireStaffCapabilityApi("staff.sales.read");
  if (gated instanceof NextResponse) return gated;

  const [personal, leaderboard] = await Promise.all([
    loadStaffPerformanceRollup(gated.actor.userId),
    loadTeamLeaderboard(8),
  ]);

  return NextResponse.json({
    success: true as const,
    catalog: SCOREBOARD_POINT_CATALOG,
    personal,
    leaderboard,
  });
}