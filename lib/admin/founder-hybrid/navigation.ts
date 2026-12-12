import type { OperationsNavId } from "@/components/admin/operations/shared/operations-nav";
import { FOUNDER_HYBRID_SHELL_ENABLED } from "@/lib/admin/founder-hybrid/flags";
import { isFounderFinanceSectionActive } from "@/lib/admin/founder-hybrid/nav";
import { resolveOperationsNavIdFromPathname } from "@/lib/admin/operations-nav-active";

const PAYROLL_HASH = "payroll-review";

/** Prevent `#fragment#fragment` when reusing finance payroll links. */
export function normalizeFounderNavHref(href: string): string {
  const hashIndex = href.indexOf("#");
  if (hashIndex === -1) return href;
  const path = href.slice(0, hashIndex);
  const fragment = href.slice(hashIndex + 1).replace(/^#+/, "").split("#")[0];
  return fragment ? `${path}#${fragment}` : path;
}

export function isFounderPayrollReviewHash(hash: string): boolean {
  const normalized = hash.replace(/^#/, "").toLowerCase();
  return normalized === PAYROLL_HASH || normalized.startsWith(`${PAYROLL_HASH}#`);
}

export function resolveFounderActiveNavId(
  pathname: string,
  hash: string,
): OperationsNavId {
  if (
    FOUNDER_HYBRID_SHELL_ENABLED &&
    pathname.startsWith("/admin/operations/staff/oversight") &&
    isFounderPayrollReviewHash(hash)
  ) {
    return "staff-payroll";
  }
  return resolveOperationsNavIdFromPathname(pathname);
}

export function shouldExpandFounderFinanceSubnav(activeId: OperationsNavId): boolean {
  return isFounderFinanceSectionActive(activeId);
}

export const FOUNDER_PAYROLL_SECTION_ID = PAYROLL_HASH;