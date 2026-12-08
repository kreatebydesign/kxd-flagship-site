import { NextResponse } from "next/server";
import { getPayloadAdminUser } from "@/lib/admin/auth";
import { denyUnlessOperatorClientAccess } from "@/lib/staff/operator-client-access";
import { countersignStrategicAgreementAsKxd } from "@/lib/strategic-master-agreement/signing/workflow";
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
  if (isPrimalStrategicSigningBlocked(loaded.pkg.seedKey, loaded.pkg)) {
    return NextResponse.json({ ok: false, error: "Forbidden for Primal strategic drafts in review." }, { status: 403 });
  }
  const denied = await denyUnlessOperatorClientAccess(user, loaded.clientId);
  if (denied) return denied;

  const body = (await request.json()) as {
    legalName?: string;
    title?: string;
    entityName?: string;
    email?: string;
    typedAcknowledgment?: string;
  };

  try {
    const result = await countersignStrategicAgreementAsKxd({
      contractId,
      legalName: String(body.legalName ?? ""),
      title: String(body.title ?? ""),
      entityName: String(body.entityName ?? ""),
      email: String(body.email ?? user.email ?? ""),
      typedAcknowledgment: String(body.typedAcknowledgment ?? body.legalName ?? ""),
      authorityConfirmed: true,
      electronicRecordsConsent: true,
      actorEmail: user.email ?? null,
    });
    return NextResponse.json({ ok: true, ...result, message: "Countersigned and PDF saved." });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "Failed." },
      { status: 400 },
    );
  }
}