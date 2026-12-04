/**
 * Routes with bespoke signature product composition (not bridge-only).
 * Updated as batches C–G migrate screens.
 */
export const PRODUCT_COMPOSED_EXACT = new Set([
  "/admin/operations/today",
  "/admin/sales",
  "/admin/sales/discover",
  "/admin/sales/leads",
  "/admin/sales/proposals",
  "/admin/operations/staff/sales",
]);

/** Dynamic routes — prefix match for composed product UI */
export const PRODUCT_COMPOSED_PREFIXES = ["/admin/sales/meeting-prep/"] as const;

/** Routes with product shell + tokens but legacy inner UI (transitional). */
export const PRODUCT_SHELL_ONLY_ZONES = [
  "founder-operations",
  "staff-operations",
  "work-engine",
  "training",
] as const;

export const PRODUCT_VISUAL_VERIFIED = new Set([
  "/admin/operations/today",
  "/admin/sales",
]);

export function isProductComposedRoute(path: string): boolean {
  if (PRODUCT_COMPOSED_EXACT.has(path)) return true;
  return PRODUCT_COMPOSED_PREFIXES.some(
    (prefix) => path.startsWith(prefix) && !path.includes("/cheat-sheet"),
  );
}

export function isProductVisualVerifiedRoute(path: string): boolean {
  return PRODUCT_VISUAL_VERIFIED.has(path);
}