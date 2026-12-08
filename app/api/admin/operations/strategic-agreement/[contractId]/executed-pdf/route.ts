import { NextResponse } from "next/server";
import { getPayloadAdminUser } from "@/lib/admin/auth";
import { denyUnlessOperatorClientAccess } from "@/lib/staff/operator-client-access";
import { normalizeLifecyclePackage } from "@/lib/proposal-lifecycle/package";
import { getPayload } from "payload";
import config from "@payload-config";
import {
  readSavedStrategicExecutedPdf,
  renderStrategicDraftPdf,
} from "@/lib/strategic-master-agreement/signing/workflow";
import { loadStrategicMasterAgreementById } from "@/lib/strategic-master-agreement/load-contract";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ contractId: string }> },
) {
  const user = await getPayloadAdminUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { contractId: idParam } = await context.params;
  const contractId = Number(idParam);
  const loaded = await loadStrategicMasterAgreementById(contractId);
  if (!loaded) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const denied = await denyUnlessOperatorClientAccess(user, loaded.clientId);
  if (denied) return denied;

  const payload = await getPayload({ config });
  const contract = (await payload.findByID({
    collection: "contracts" as never,
    id: contractId,
    depth: 0,
    overrideAccess: true,
  })) as { lifecyclePackage?: unknown };
  const lifecycle = normalizeLifecyclePackage(contract.lifecyclePackage);
  const hash = lifecycle.strategicExecution?.executedContentHash;
  if (!hash) {
    const draft = await renderStrategicDraftPdf(contractId);
    return new NextResponse(new Uint8Array(draft), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="strategic-agreement-draft.pdf"`,
      },
    });
  }
  const saved = readSavedStrategicExecutedPdf(contractId, hash);
  if (!saved) return NextResponse.json({ error: "Executed PDF missing." }, { status: 404 });
  return new NextResponse(new Uint8Array(saved), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="strategic-agreement-executed.pdf"`,
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}