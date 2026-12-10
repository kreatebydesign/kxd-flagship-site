import type { KxdBadgeVariant } from "@/components/os";

export function productBadgeClass(variant: KxdBadgeVariant | string = "default"): string {
  switch (variant) {
    case "success":
      return "kxd-product-badge kxd-product-badge--success";
    case "critical":
      return "kxd-product-badge kxd-product-badge--critical";
    case "warning":
      return "kxd-product-badge kxd-product-badge--warning";
    case "status":
      return "kxd-product-badge kxd-product-badge--status";
    default:
      return "kxd-product-badge";
  }
}