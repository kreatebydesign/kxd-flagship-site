import { FOUNDER_HYBRID_SHELL_ENABLED } from "@/lib/admin/founder-hybrid/flags";
import {
  FOUNDER_PRIMARY_NAV,
  FOUNDER_SETTINGS_HREFS,
} from "@/lib/admin/founder-hybrid/nav";
import {
  isFounderPayrollReviewHash,
  resolveFounderActiveNavId,
} from "@/lib/admin/founder-hybrid/navigation";

/**
 * Founder hybrid center header title (replaces generic "Intelligence" on operations routes).
 */
export function resolveFounderExecutiveHeaderTitle(
  pathname: string,
  hash = "",
): string | null {
  if (!FOUNDER_HYBRID_SHELL_ENABLED) return null;

  if (
    pathname.startsWith("/admin/operations/staff/oversight") &&
    isFounderPayrollReviewHash(hash)
  ) {
    return "Payroll";
  }

  const activeId = resolveFounderActiveNavId(pathname, hash);
  if (activeId === "staff-payroll") return "Payroll";
  if (activeId === "money-moves") return "Money moves";
  if (activeId === "commercial-agreements") return "Agreements";
  if (activeId === "accounts") return "Finance";

  if (pathname.startsWith("/admin/operations/client-command/")) {
    return "Clients";
  }

  for (const item of FOUNDER_SETTINGS_HREFS) {
    if (pathname === item.href || pathname.startsWith(`${item.href}/`)) {
      return item.label;
    }
  }

  if (activeId === "settings") return "Settings";
  if (activeId === "platform") return "Platform";

  for (const item of FOUNDER_PRIMARY_NAV) {
    if (item.id === activeId || item.alsoActiveFor?.includes(activeId)) {
      return item.label;
    }
  }

  let best: (typeof FOUNDER_PRIMARY_NAV)[number] | null = null;
  for (const item of FOUNDER_PRIMARY_NAV) {
    const match =
      pathname === item.href || pathname.startsWith(`${item.href}/`);
    if (match && (!best || item.href.length > best.href.length)) {
      best = item;
    }
  }

  return best?.label ?? null;
}