/** Cookie set when a staff member arrives via Primal OS business management bridge. */
export const PRIMAL_BUSINESS_MGMT_SESSION_COOKIE = "primal_business_mgmt_session" as const;

/** Absolute URL back to Primal `/ops/management` (preview/prod configured on KXD). */
export const PRIMAL_BUSINESS_MGMT_RETURN_COOKIE = "primal_business_mgmt_return" as const;

/** Portal path after welcome (e.g. /portal/calendar, /portal/leads). */
export const PRIMAL_BUSINESS_MGMT_DEST_COOKIE = "primal_business_mgmt_dest" as const;

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

const ALLOWED_BRIDGE_DEST_PREFIXES = [
  "/portal/calendar",
  "/portal/leads",
  "/portal/strategic-agreement",
  "/portal/agreement",
  "/portal",
] as const;

export function normalizePrimalManagementDestPath(path: string | null | undefined): string | null {
  const raw = path?.trim();
  if (!raw || !raw.startsWith("/portal")) return null;
  const pathname = raw.split("?")[0] ?? raw;
  const allowed = ALLOWED_BRIDGE_DEST_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  return allowed ? pathname : null;
}

export function resolvePrimalBusinessManagementReturnUrl(): string | null {
  const configured = process.env.PRIMAL_BUSINESS_MANAGEMENT_RETURN_URL?.trim();
  return configured || null;
}

export function primalBusinessManagementCookieOptions(maxAgeSeconds = SESSION_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export function isPrimalManagementBridgeQuery(searchParams: URLSearchParams): boolean {
  return searchParams.get("primal_mgmt") === "1";
}