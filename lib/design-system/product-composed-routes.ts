/**
 * Composed route registry — bespoke screens + canonical primitive coverage.
 */
import fs from "node:fs";
import path from "node:path";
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
  "/admin/operations/clients",
]);

/** Architecture families with engineering visual verification (sample captures + smoke). */
export function loadEngineeringVerifiedRouteTemplates(): Set<string> {
  try {
    const file = path.join(process.cwd(), "docs/generated/product-engineering-route-cert.json");
    if (!fs.existsSync(file)) return new Set();
    const data = JSON.parse(fs.readFileSync(file, "utf8")) as {
      engineeringVerifiedRouteTemplates?: string[];
    };
    return new Set(data.engineeringVerifiedRouteTemplates ?? []);
  } catch {
    return new Set();
  }
}

export function isEngineeringSmokeVerifiedRoute(path: string): boolean {
  return loadEngineeringVerifiedRouteTemplates().has(path);
}

export function loadEngineeringVerifiedArchitectures(): Set<ProductPageArchitecture> {
  try {
    const file = path.join(process.cwd(), "docs/generated/product-architecture-visual-cert.json");
    if (!fs.existsSync(file)) return new Set();
    const data = JSON.parse(fs.readFileSync(file, "utf8")) as {
      engineeringVerifiedArchitectures?: ProductPageArchitecture[];
    };
    return new Set(data.engineeringVerifiedArchitectures ?? []);
  } catch {
    return new Set();
  }
}

export function isFounderVisualVerifiedRoute(path: string): boolean {
  return PRODUCT_VISUAL_VERIFIED.has(path);
}

export function isEngineeringArchitectureVerifiedRoute(path: string, zone?: string): boolean {
  if (!zone || !CANONICAL_PRIMITIVE_ZONES.has(zone)) return false;
  if (isBespokeComposedRoute(path)) return false;
  const arch = getRouteArchitecture(path);
  return loadEngineeringVerifiedArchitectures().has(arch);
}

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

export function resolveVisualVerificationKind(
  path: string,
  zone?: string,
): "founder" | "engineering" | "pending" {
  if (isFounderVisualVerifiedRoute(path)) return "founder";
  if (isEngineeringSmokeVerifiedRoute(path)) return "engineering";
  if (isEngineeringArchitectureVerifiedRoute(path, zone)) return "engineering";
  return "pending";
}

export { CANONICAL_PRIMITIVE_ZONES };