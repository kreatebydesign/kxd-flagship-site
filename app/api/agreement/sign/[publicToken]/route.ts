import { NextResponse } from "next/server";
import { signStrategicAgreementAsClient } from "@/lib/strategic-master-agreement/signing/workflow";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ publicToken: string }> },
) {
  const { publicToken } = await context.params;
  const body = (await request.json()) as Record<string, unknown>;
  const forwarded = request.headers.get("x-forwarded-for");
  try {
    const result = await signStrategicAgreementAsClient(publicToken, {
      name: String(body.name ?? ""),
      title: String(body.title ?? ""),
      organization: String(body.organization ?? ""),
      email: String(body.email ?? ""),
      typedAcknowledgment: String(body.typedAcknowledgment ?? ""),
      authorityConfirmed: Boolean(body.authorityConfirmed),
      reviewedConfirmed: Boolean(body.reviewedConfirmed),
      electronicRecordsConsent: Boolean(body.electronicRecordsConsent),
      clientPartyKey: body.clientPartyKey ? String(body.clientPartyKey) : undefined,
      ipAddress: forwarded?.split(",")[0]?.trim() || null,
      userAgent: request.headers.get("user-agent"),
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "Signing failed." },
      { status: 400 },
    );
  }
}