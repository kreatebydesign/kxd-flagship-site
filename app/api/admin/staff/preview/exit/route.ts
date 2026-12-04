import { NextResponse } from "next/server";
import { requirePayloadAdminApi } from "@/lib/admin/auth";
import { staffActorFromUser } from "@/lib/staff/actor";
import { actorHasStaffCapability } from "@/lib/staff/permissions";
import { clearStaffPreviewCookie } from "@/lib/staff/preview";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST() {
  const auth = await requirePayloadAdminApi();
  if (auth instanceof NextResponse) return auth;
  const operator = staffActorFromUser(auth);
  if (!operator || !actorHasStaffCapability(operator, "admin.preview-staff")) {
    return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 403 });
  }

  await clearStaffPreviewCookie();

  return NextResponse.json({
    success: true,
    redirectTo: "/admin/operations/staff/oversight",
  });
}
