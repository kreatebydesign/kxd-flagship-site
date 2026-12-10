import { NextResponse } from "next/server";
import { requirePayloadAdminApi } from "@/lib/admin/auth";
import { createManualRadarReview } from "@/lib/sales-intelligence/radar/intake";
import { staffActorFromUser } from "@/lib/staff/actor";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Founder-only intake for externally researched prospects with verified evidence.
 * Creates a radar review queue row; does not create sales-leads or send outreach.
 */
export async function POST(request: Request) {
  const admin = await requirePayloadAdminApi();
  if (admin instanceof NextResponse) return admin;

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const businessName = String(body.businessName ?? "").trim();
  const evidenceSummary = String(body.evidenceSummary ?? "").trim();
  const contactVerificationStatus = body.contactVerificationStatus;

  if (!businessName || !evidenceSummary) {
    return NextResponse.json(
      { success: false, error: "Business name and evidence summary are required." },
      { status: 400 },
    );
  }

  if (contactVerificationStatus !== "verified") {
    return NextResponse.json(
      {
        success: false,
        error: "Verified external prospects require contactVerificationStatus: verified.",
      },
      { status: 400 },
    );
  }

  const sourceUrls = Array.isArray(body.sourceUrls)
    ? body.sourceUrls.map((u) => String(u)).filter(Boolean)
    : [];
  if (sourceUrls.length === 0) {
    return NextResponse.json(
      { success: false, error: "At least one source URL is required." },
      { status: 400 },
    );
  }

  const actor = staffActorFromUser(admin.user);
  if (!actor) {
    return NextResponse.json(
      { success: false, error: "Staff actor could not be resolved for this session." },
      { status: 403 },
    );
  }

  const created = await createManualRadarReview({
    businessName,
    evidenceSummary,
    sourceUrls,
    buyingSignals: body.buyingSignals != null ? String(body.buyingSignals) : undefined,
    serviceFit: body.serviceFit != null ? String(body.serviceFit) : undefined,
    contactVerificationStatus: "verified",
    businessIdentityVerified: body.businessIdentityVerified === true,
    explicitBuyingSignal: body.explicitBuyingSignal === true,
    strongFit: body.strongFit === true,
    staffUserId: actor.userId,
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
    queuePath: "/admin/sales/discover",
  });
}