import "server-only";

import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  getPayloadAdminUser,
  requirePayloadAdminApi,
  requirePayloadAdminPage,
} from "@/lib/admin/auth";
import { staffActorFromUser } from "./actor";
import {
  STAFF_HOME_PATH,
  STAFF_WELCOME_PATH,
  actorHasStaffCapability,
  assertStaffCapability,
  isRestrictedStaff,
  isStaffAllowedApiPath,
  isStaffAllowedPagePath,
  isStaffWorkListAllowed,
  staffLandingPathForActor,
} from "./permissions";
import type { StaffCapability } from "./types";
import { getStaffPreviewSession } from "./preview";
import { staffMayAccessClient } from "./client-assignments";
import { resolveStaffAwarePathname } from "./aware-pathname";

export async function resolveRequestPathname(
  fallback = STAFF_HOME_PATH,
): Promise<string> {
  const h = await headers();
  // Use only middleware-provided pathname — `next-url` can reflect a prior
  // client navigation (e.g. Today) during nested RSC layout runs.
  return h.get("x-kxd-pathname") || h.get("x-invoke-path") || fallback;
}

/**
 * Gate operations pages for restricted staff (deny-by-default).
 * Admins pass through. Staff land on staff home / welcome.
 */
export async function requireStaffAwarePage(returnPath?: string) {
  const user = await requirePayloadAdminPage(returnPath ?? STAFF_HOME_PATH);
  const actor = staffActorFromUser(user);
  if (!actor) return user;

  const rawPath = await resolveRequestPathname("");
  const pathname = resolveStaffAwarePathname(rawPath, returnPath);
  const landing = staffLandingPathForActor(actor);

  if (isRestrictedStaff(actor)) {
    if (!pathname) {
      redirect(landing);
    }

    if (
      !actor.onboardingCompletedAt &&
      !pathname.startsWith(STAFF_WELCOME_PATH) &&
      !pathname.startsWith("/admin/training")
    ) {
      redirect(STAFF_WELCOME_PATH);
    }

    if (
      pathname === "/admin" ||
      pathname === "/admin/" ||
      pathname.startsWith("/admin/collections") ||
      pathname.startsWith("/admin/globals") ||
      pathname === "/admin/operations" ||
      pathname === "/admin/operations/" ||
      pathname === "/admin/operations/today" ||
      pathname.startsWith("/admin/operations/today/")
    ) {
      redirect(landing);
    }

    if (!isStaffWorkListAllowed(pathname, actor)) {
      redirect(landing);
    }

    if (!isStaffAllowedPagePath(pathname, actor)) {
      redirect(landing);
    }
  }

  return user;
}

export async function requireStaffCapabilityApi(
  capability: StaffCapability,
  request?: Request,
) {
  const auth = await requirePayloadAdminApi(request);
  if (auth instanceof NextResponse) return auth;
  const actor = staffActorFromUser(auth);
  if (!actor) {
    return NextResponse.json(
      { success: false, error: "Unauthorized." },
      { status: 401 },
    );
  }

  const preview = await getStaffPreviewSession();
  if (preview) {
    return NextResponse.json(
      {
        success: false,
        error: "Preview mode is read-only. Changes are disabled.",
      },
      { status: 403 },
    );
  }

  const pathname = await resolveRequestPathname("/api/admin/staff");
  if (!isStaffAllowedApiPath(pathname, actor) && isRestrictedStaff(actor)) {
    return NextResponse.json(
      { success: false, error: "Staff permission denied for this API." },
      { status: 403 },
    );
  }

  try {
    assertStaffCapability(actor, capability);
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Permission denied.",
      },
      { status: 403 },
    );
  }

  return { user: auth, actor };
}

/** Read-only staff API gate — allows operator preview of staff surfaces. */
export async function requireStaffCapabilityReadApi(
  capability: StaffCapability,
  request?: Request,
) {
  const auth = await requirePayloadAdminApi(request);
  if (auth instanceof NextResponse) return auth;
  const actor = staffActorFromUser(auth);
  if (!actor) {
    return NextResponse.json(
      { success: false, error: "Unauthorized." },
      { status: 401 },
    );
  }

  const pathname = await resolveRequestPathname("/api/admin/staff");
  if (!isStaffAllowedApiPath(pathname, actor) && isRestrictedStaff(actor)) {
    return NextResponse.json(
      { success: false, error: "Staff permission denied for this API." },
      { status: 403 },
    );
  }

  try {
    assertStaffCapability(actor, capability);
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Permission denied.",
      },
      { status: 403 },
    );
  }

  const preview = await getStaffPreviewSession();
  return { user: auth, actor, preview };
}

export async function requireAdminOversightApi() {
  return requireStaffCapabilityApi("admin.oversight");
}

/**
 * Restricted staff may only read/mutate work assigned to them.
 * Admins pass. Returns a 403/404 NextResponse on denial, or null when allowed.
 */
export async function denyUnlessStaffAssignedWork(
  user: object,
  workId: number,
): Promise<NextResponse | null> {
  const actor = staffActorFromUser(user);
  if (!actor || !isRestrictedStaff(actor)) return null;

  const { getWorkItem } = await import("@/lib/work/services");
  const work = await getWorkItem(workId);
  if (!work) {
    return NextResponse.json(
      { success: false, ok: false, error: "Work not found." },
      { status: 404 },
    );
  }
  if (work.assignedToId !== actor.userId) {
    return NextResponse.json(
      {
        success: false,
        ok: false,
        error: "Staff permission denied for this work item.",
      },
      { status: 403 },
    );
  }
  const clientOk = await staffMayAccessClient(actor, work.clientId);
  if (!clientOk) {
    return NextResponse.json(
      {
        success: false,
        ok: false,
        error: "Staff permission denied: client not in assigned scope.",
      },
      { status: 403 },
    );
  }
  return null;
}

/**
 * Restricted staff with assigned-client scope may only touch client-requests
 * for clients they are assigned to.
 */
export async function denyUnlessStaffClientRequest(
  user: object,
  requestId: number,
): Promise<NextResponse | null> {
  const actor = staffActorFromUser(user);
  if (!actor || !isRestrictedStaff(actor)) return null;

  const { getPayload } = await import("payload");
  const config = (await import("@payload-config")).default;
  const payload = await getPayload({ config });

  let clientId: number | null = null;
  try {
    const doc = await payload.findByID({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: "client-requests" as any,
      id: requestId,
      depth: 0,
      overrideAccess: true,
    });
    const raw = (doc as { client?: unknown }).client;
    if (typeof raw === "number") clientId = raw;
    else if (raw && typeof raw === "object" && "id" in raw) {
      clientId = Number((raw as { id: unknown }).id) || null;
    }
  } catch {
    return NextResponse.json(
      { success: false, ok: false, error: "Request not found." },
      { status: 404 },
    );
  }

  const allowed = await staffMayAccessClient(actor, clientId);
  if (!allowed) {
    return NextResponse.json(
      {
        success: false,
        ok: false,
        error: "Staff permission denied: client not in assigned scope.",
      },
      { status: 403 },
    );
  }
  return null;
}

export async function getStaffActorOrNull() {
  const user = await getPayloadAdminUser();
  return staffActorFromUser(user);
}

export function staffCanUseFullNav(user: unknown): boolean {
  if (!user || typeof user !== "object") return false;
  const actor = staffActorFromUser(user);
  if (!actor) return false;
  return actorHasStaffCapability(actor, "admin.full-operations");
}
