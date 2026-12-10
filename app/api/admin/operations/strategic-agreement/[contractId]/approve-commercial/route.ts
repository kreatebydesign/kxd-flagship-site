import { NextResponse } from "next/server";
import { requirePayloadAdminApi } from "@/lib/admin/auth";
import { denyUnlessOperatorClientAccess } from "@/lib/staff/operator-client-access";
import { loadStrategicMasterAgreementById } from "@/lib/strategic-master-agreement/load-contract";
import { approvePrimalFounderCommercialTerms } from "@/lib/strategic-master-agreement/signing/founder-approval";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ contractId: string }> },
) {
  const auth = await requirePayloadAdminApi(request);
  if (auth instanceof NextResponse) return auth;

  const { contractId } = await context.params;
  const id = Number(contractId);
  if (!Number.isFinite(id)) {
    return NextResponse.json({ ok: false, error: "Invalid contract id." }, { status: 400 });
  }
  const loaded = await loadStrategicMasterAgreementById(id);
  if (!loaded) {
    return NextResponse.json({ ok: false, error: "Agreement not found." }, { status: 404 });
  }
  const denied = await denyUnlessOperatorClientAccess(auth, loaded.clientId);
  if (denied) return denied;

  try {
    const result = await approvePrimalFounderCommercialTerms({
      contractId: id,
      actorEmail: String(auth.email ?? ""),
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "Approval failed." },
      { status: 400 },
    );
  }
}