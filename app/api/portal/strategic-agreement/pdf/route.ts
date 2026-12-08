import { NextResponse } from "next/server";
import { getPortalSession } from "@/lib/portal/session";
import { renderStrategicMasterAgreementPdf } from "@/lib/strategic-master-agreement/export-pdf";
import { composeStrategicMasterAgreementBody } from "@/lib/strategic-master-agreement/compose-body";
import { loadStrategicMasterAgreementById } from "@/lib/strategic-master-agreement/load-contract";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getPortalSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const contractId = Number(url.searchParams.get("contractId"));
  if (!contractId) {
    return NextResponse.json({ error: "contractId required" }, { status: 400 });
  }

  const loaded = await loadStrategicMasterAgreementById(contractId, session.clientId);
  if (!loaded || !loaded.pkg.portalReviewEnabled) {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }

  const body =
    loaded.clientFacingBody.trim() || composeStrategicMasterAgreementBody(loaded.pkg);
  const pdf = await renderStrategicMasterAgreementPdf({
    title: loaded.pkg.title,
    version: loaded.pkg.agreementVersion,
    reviewStatusLabel: loaded.pkg.reviewStatusLabel,
    body,
  });

  const filename = `strategic-agreement-v${loaded.pkg.agreementVersion}.pdf`;
  return new NextResponse(new Uint8Array(pdf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}