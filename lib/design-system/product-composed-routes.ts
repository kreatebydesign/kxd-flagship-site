/**
 * Composed route registry — bespoke screens + canonical primitive coverage.
 */
import {
  CANONICAL_PRIMITIVE_ZONES,
  resolveProductPageArchitecture,
  type ProductPageArchitecture,
} from "./product-page-architectures";

export const PRODUCT_COMPOSED_EXACT = new Set([
  "/admin/operations/today",
  "/admin/sales",
  "/admin/sales/discover",
  "/admin/sales/leads",
  "/admin/sales/proposals",
  "/admin/operations/staff/sales",
  "/admin/operations/staff/oversight/workspace-review",
]);

export const PRODUCT_COMPOSED_PREFIXES = ["/admin/sales/meeting-prep/"] as const;

export const PRODUCT_VISUAL_VERIFIED = new Set([
  "/admin/operations/today",
  "/admin/sales",
  "/admin/operations/staff",
  "/admin/operations/staff/sales",
  "/admin/operations/staff/oversight/workspace-review",
]);

export function isBespokeComposedRoute(path: string): boolean {
  if (PRODUCT_COMPOSED_EXACT.has(path)) return true;
  return PRODUCT_COMPOSED_PREFIXES.some(
    (prefix) => path.startsWith(prefix) && !path.includes("/cheat-sheet"),
  );
}

const PORTAL_FAMILY_ZONES = new Set(["client-portal", "authentication"]);

export function isProductComposedRoute(path: string, zone?: string): boolean {
  if (isBespokeComposedRoute(path)) return true;
  if (zone && CANONICAL_PRIMITIVE_ZONES.has(zone)) {
    return true;
  }
  if (zone && PORTAL_FAMILY_ZONES.has(zone)) {
    return true;
  }
  if (zone === "transactional") {
    return true;
  }
  return false;
}

export function getRouteArchitecture(path: string): ProductPageArchitecture {
  return resolveProductPageArchitecture(path);
}

export function isProductVisualVerifiedRoute(path: string): boolean {
  return PRODUCT_VISUAL_VERIFIED.has(path);
}

export { CANONICAL_PRIMITIVE_ZONES };