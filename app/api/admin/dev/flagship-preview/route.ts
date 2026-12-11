import { NextResponse } from "next/server";
import { requirePayloadAdminApi } from "@/lib/admin/auth";
import { isFlagshipDevPreviewEnabled } from "@/lib/design-system/flagship-preview";
import { FLAGSHIP_PREVIEW_COOKIE } from "@/lib/design-system/flagship-routes";

export async function POST(req: Request) {
  if (!isFlagshipDevPreviewEnabled()) {
    return NextResponse.json({ success: false, error: "Not available." }, { status: 404 });
  }
  const auth = await requirePayloadAdminApi(req);
  if (auth instanceof NextResponse) return auth;

  const body = (await req.json().catch(() => ({}))) as { enabled?: boolean };
  const enabled = body.enabled !== false;
  const res = NextResponse.json({ success: true, enabled });
  res.cookies.set(FLAGSHIP_PREVIEW_COOKIE, enabled ? "1" : "0", {
    path: "/",
    httpOnly: false,
    sameSite: "lax",
    maxAge: enabled ? 60 * 60 * 12 : 0,
  });
  return res;
}