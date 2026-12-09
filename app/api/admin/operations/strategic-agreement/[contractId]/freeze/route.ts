import { NextResponse } from "next/server";
import { getPayloadAdminUser } from "@/lib/admin/auth";
import { denyUnlessOperatorClientAccess } from "@/lib/staff/operator-client-access";
import { freezeStrategicAgreementVersion } from "@/lib/strategic-master-agreement/signing/workflow";
import { loadStrategicMasterAgreementById } from "@/lib/strategic-master-agreement/load-contract";
import { isPrimalStrategicSigningBlocked } from "@/lib/strategic-master-agreement/primal-guard";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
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
  const pkg = loaded.pkg;
  if (isPrimalStrategicSigningBlocked(pkg?.seedKey, pkg)) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Primal strategic agreement draft cannot be frozen for signing until founder authorizes execution and enables signingConfigured.",
      },
      { status: 403 },
    );
  }
  if (!pkg?.signingConfigured) {
    return NextResponse.json({ ok: false, error: "Signing not configured." }, { status: 403 });
  }
  const result = await freezeStrategicAgreementVersion({
    contractId,
    actorEmail: user.email ?? null,
  });
  return NextResponse.json({ ok: true, ...result, message: "Version frozen." });
}