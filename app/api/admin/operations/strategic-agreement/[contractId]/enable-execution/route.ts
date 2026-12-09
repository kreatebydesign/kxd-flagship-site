import { NextResponse } from "next/server";
import { enablePrimalExecutionWorkflow } from "@/lib/strategic-master-agreement/signing/founder-approval";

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
  try {
    const result = await enablePrimalExecutionWorkflow({ contractId: id });
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "Enable failed." },
      { status: 400 },
    );
  }
}