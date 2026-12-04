/** Routes certified for isolated Flagship preview navigation (dev only). */

export const FLAGSHIP_PREVIEW_COOKIE = "kxd_flagship_preview";

export const FLAGSHIP_SUPPORTED_EXACT = new Set([
  "/admin/operations/today",
  "/admin/operations/design-system/flagship-review",
  "/admin/sales",
  "/admin/sales/discover",
  "/admin/sales/leads",
  "/admin/operations/staff/sales",
]);

export const FLAGSHIP_SUPPORTED_PREFIXES = [
  "/admin/sales/",
  "/admin/operations/staff/sales/",
] as const;

export function isFlagshipSupportedPath(pathname: string): boolean {
  const path = pathname.split("?")[0] || "/";
  if (FLAGSHIP_SUPPORTED_EXACT.has(path)) return true;
  return FLAGSHIP_SUPPORTED_PREFIXES.some((p) => path.startsWith(p));
}

export const FLAGSHIP_REVIEW_HUB_PATH = "/admin/operations/staff/oversight/sales-review";