import { NextResponse } from "next/server";
import { hashPublicToken, timingSafeEqualHex } from "@/lib/proposal-lifecycle/hash";
import { normalizeLifecyclePackage } from "@/lib/proposal-lifecycle/package";
import { getPayload } from "payload";
import config from "@payload-config";
import {
  isStrategicMasterAgreementSource,
  parseStrategicMasterAgreementPackage,
} from "@/lib/strategic-master-agreement/parse-package";
import { renderStrategicMasterAgreementPdf } from "@/lib/strategic-master-agreement/export-pdf";
import { resolveStrategicMasterAgreementClientFacingBody } from "@/lib/strategic-master-agreement/resolve-client-facing";
import { resolveStrategicClientReviewStatusLabel } from "@/lib/strategic-master-agreement/workspace-presentation";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ publicToken: string }> },
) {
  const { publicToken } = await context.params;
  const tokenHash = hashPublicToken(publicToken);
  const payload = await getPayload({ config });
  const found = await payload.find({
    collection: "contracts" as never,
    where: { signingTokenHash: { equals: tokenHash } },
    limit: 1,
    overrideAccess: true,
  });
  const contract = found.docs[0] as Record<string, unknown> | undefined;
  if (!contract) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!isStrategicMasterAgreementSource(String(contract.agreementSource ?? ""))) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const lifecycle = normalizeLifecyclePackage(contract.lifecyclePackage);
  if (
    lifecycle.signingTokenHash &&
    !timingSafeEqualHex(lifecycle.signingTokenHash, tokenHash)
  ) {
    return NextResponse.json({ error: "Invalid link" }, { status: 403 });
  }
  const pkg = parseStrategicMasterAgreementPackage(contract.legalProvisions);
  if (!pkg) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = resolveStrategicMasterAgreementClientFacingBody(contract);
  const reviewStatusLabel = resolveStrategicClientReviewStatusLabel({
    pkg,
    contractStatus: String(contract.status ?? "sent-for-signature"),
  });
  const pdf = await renderStrategicMasterAgreementPdf({
    title: pkg.title,
    version: pkg.agreementVersion,
    reviewStatusLabel,
    clientDisplayName: pkg.clientDisplayName,
    body,
    variant: "black-gold",
  });
  const filename = `agreement-v${pkg.agreementVersion}-draft.pdf`;
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}