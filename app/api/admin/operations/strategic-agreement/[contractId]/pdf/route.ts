import { NextResponse } from "next/server";
import { getPayloadAdminUser } from "@/lib/admin/auth";
import { denyUnlessOperatorClientAccess } from "@/lib/staff/operator-client-access";
import { renderStrategicMasterAgreementPdf } from "@/lib/strategic-master-agreement/export-pdf";
import { loadStrategicMasterAgreementById } from "@/lib/strategic-master-agreement/load-contract";
import { composeStrategicMasterAgreementBody } from "@/lib/strategic-master-agreement/compose-body";
import { isPrimalStrategicExportFilename } from "@/lib/strategic-master-agreement/primal-guard";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ contractId: string }> },
) {
  const user = await getPayloadAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { contractId: contractIdParam } = await context.params;
  const contractId = Number(contractIdParam);
  if (!contractId) {
    return NextResponse.json({ error: "Invalid contract" }, { status: 400 });
  }

  const loaded = await loadStrategicMasterAgreementById(contractId);
  if (!loaded) {
    return NextResponse.json({ error: "Agreement not found" }, { status: 404 });
  }

  const denied = await denyUnlessOperatorClientAccess(user, loaded.clientId);
  if (denied) return denied;

  const body =
    loaded.clientFacingBody.trim() || composeStrategicMasterAgreementBody(loaded.pkg);
  const pdf = await renderStrategicMasterAgreementPdf({
    title: loaded.pkg.title,
    version: loaded.pkg.agreementVersion,
    reviewStatusLabel: loaded.pkg.reviewStatusLabel,
    clientDisplayName: loaded.pkg.clientDisplayName,
    body,
    variant: "black-gold",
    commercial: loaded.pkg.commercial,
  });

  const filename = isPrimalStrategicExportFilename(loaded.pkg.seedKey)
    ? `primal-strategic-agreement-v${loaded.pkg.agreementVersion}-draft.pdf`
    : `strategic-agreement-v${loaded.pkg.agreementVersion}-draft.pdf`;
  return new NextResponse(new Uint8Array(pdf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}