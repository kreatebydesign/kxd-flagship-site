import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";
import { parseStrategicMasterAgreementPackage } from "@/lib/strategic-master-agreement/parse-package";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  context: { params: Promise<{ contractId: string }> },
) {
  const { contractId } = await context.params;
  const id = Number(contractId);
  if (!Number.isFinite(id)) {
    return NextResponse.json({ ok: false, error: "Invalid contract id." }, { status: 400 });
  }
  const payload = await getPayload({ config });
  const contract = (await payload.findByID({
    collection: "contracts" as never,
    id,
    depth: 0,
    overrideAccess: true,
  })) as Record<string, unknown>;
  const root = (contract.legalProvisions ?? {}) as Record<string, unknown>;
  const pkg = parseStrategicMasterAgreementPackage(contract.legalProvisions);
  if (!pkg) {
    return NextResponse.json({ ok: false, error: "Strategic package missing." }, { status: 400 });
  }
  const next = {
    ...root,
    strategicMasterAgreement: {
      ...pkg,
      executionReleaseBlockers: [],
    },
  };
  await payload.update({
    collection: "contracts" as never,
    id,
    data: { legalProvisions: next } as never,
    overrideAccess: true,
  });
  return NextResponse.json({ ok: true });
}