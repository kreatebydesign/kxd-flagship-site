import { NextResponse } from "next/server";
import { requirePayloadAdminApi } from "@/lib/admin/auth";
import { scanDiscoverableProspects } from "@/lib/sales-intelligence/discovery/scan";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Founder-only read-only scan of unpromoted inbound, audits, research, and radar rows.
 * Does not create prospects or send communications.
 */
export async function GET(request: Request) {
  const admin = await requirePayloadAdminApi();
  if (admin instanceof NextResponse) return admin;

  const url = new URL(request.url);
  const limit = Math.min(
    100,
    Math.max(5, Number(url.searchParams.get("limitPerSource") ?? 40)),
  );

  const result = await scanDiscoverableProspects(limit);
  return NextResponse.json({ success: true, ...result });
}