import { NextResponse } from "next/server";
import { requireStaffCapabilityApi } from "@/lib/staff/guard";
import { createManualRadarReview } from "@/lib/sales-intelligence/radar/intake";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const gated = await requireStaffCapabilityApi("staff.sales.manage");
  if (gated instanceof NextResponse) return gated;

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const businessName = String(body.businessName ?? "").trim();
  const evidenceSummary = String(body.evidenceSummary ?? "").trim();
  if (!businessName || !evidenceSummary) {
    return NextResponse.json(
      { success: false, error: "Business name and evidence summary are required." },
      { status: 400 },
    );
  }

  const sourceUrls = Array.isArray(body.sourceUrls)
    ? body.sourceUrls.map((u) => String(u))
    : undefined;

  const created = await createManualRadarReview({
    businessName,
    evidenceSummary,
    sourceUrls,
    buyingSignals: body.buyingSignals != null ? String(body.buyingSignals) : undefined,
    serviceFit: body.serviceFit != null ? String(body.serviceFit) : undefined,
    contactVerificationStatus:
      body.contactVerificationStatus === "verified" ||
      body.contactVerificationStatus === "partial"
        ? body.contactVerificationStatus
        : "unverified",
    businessIdentityVerified: body.businessIdentityVerified === true,
    explicitBuyingSignal: body.explicitBuyingSignal === true,
    strongFit: body.strongFit === true,
    staffUserId: gated.actor.userId,
  });

  if (!created.ok) {
    return NextResponse.json(
      { success: false, error: created.error },
      { status: created.status },
    );
  }

  return NextResponse.json({
    success: true,
    reviewId: created.id,
    intentClass: created.intentClass,
  });
}