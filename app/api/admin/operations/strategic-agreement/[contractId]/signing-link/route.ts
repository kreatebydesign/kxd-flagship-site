import { NextResponse } from "next/server";
import { getPayloadAdminUser } from "@/lib/admin/auth";
import { denyUnlessOperatorClientAccess } from "@/lib/staff/operator-client-access";
import { issueStrategicSigningLink } from "@/lib/strategic-master-agreement/signing/workflow";
import { loadStrategicMasterAgreementById } from "@/lib/strategic-master-agreement/load-contract";
import { isPrimalStrategicSigningBlocked } from "@/lib/strategic-master-agreement/primal-guard";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ contractId: string }> },
) {
  const user = await getPayloadAdminUser();
  if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  const { contractId: idParam } = await context.params;
  const contractId = Number(idParam);
  const loaded = await loadStrategicMasterAgreementById(contractId);
  if (!loaded) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  const denied = await denyUnlessOperatorClientAccess(user, loaded.clientId);
  if (denied) return denied;
  if (isPrimalStrategicSigningBlocked(loaded.pkg.seedKey, loaded.pkg)) {
    return NextResponse.json(
      { ok: false, error: "Signing links are disabled for Primal strategic agreement drafts in review." },
      { status: 403 },
    );
  }

  const body = (await request.json()) as {
    recipientName?: string;
    recipientEmail?: string;
    confirmReissue?: boolean;
  };

  const activeToken = Boolean(loaded.lifecycle.signingTokenHash);
  const revoked = Boolean(loaded.lifecycle.signingTokenRevokedAt);
  if (activeToken && !revoked && !body.confirmReissue) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "An active signing link already exists for this agreement. Set confirmReissue to replace it (the previous link will stop working).",
      },
      { status: 409 },
    );
  }

  try {
    const result = await issueStrategicSigningLink({
      contractId,
      recipientName: String(body.recipientName ?? ""),
      recipientEmail: String(body.recipientEmail ?? ""),
      actorEmail: user.email ?? null,
      baseUrl: new URL(request.url).origin,
    });
    return NextResponse.json({
      ok: true,
      signingUrl: result.signingUrl,
      message: "Signing link issued.",
    });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "Failed." },
      { status: 400 },
    );
  }
}