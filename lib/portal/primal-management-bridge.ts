/** Cookie set when a staff member arrives via Primal OS business management bridge. */
export const PRIMAL_BUSINESS_MGMT_SESSION_COOKIE = "primal_business_mgmt_session" as const;

/** Absolute URL back to Primal `/ops/management` (preview/prod configured on KXD). */
export const PRIMAL_BUSINESS_MGMT_RETURN_COOKIE = "primal_business_mgmt_return" as const;

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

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