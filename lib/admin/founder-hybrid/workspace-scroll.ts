import {
  FOUNDER_PAYROLL_SECTION_ID,
  isFounderPayrollReviewHash,
} from "@/lib/admin/founder-hybrid/navigation";

export const FOUNDER_WORKSPACE_MAIN_SELECTOR = ".kxd-os-app__main";

export function getFounderWorkspaceScrollContainer(): HTMLElement | null {
  const main = document.querySelector(FOUNDER_WORKSPACE_MAIN_SELECTOR);
  return main instanceof HTMLElement ? main : null;
}

/** Reset all scroll surfaces that can retain offset in the persistent founder shell. */
export function scrollFounderWorkspaceToTop(): void {
  const main = getFounderWorkspaceScrollContainer();
  if (main) {
    main.scrollTop = 0;
    main.scrollLeft = 0;
  }
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

const PAYROLL_SCROLL_HEADER_CLEARANCE_PX = 12;

/**
 * Scroll the primary workspace pane to a hash target inside `.kxd-os-app__main`.
 * Avoids `scrollIntoView`, which can target the wrong ancestor or fight sticky headers.
 */
export function scrollFounderWorkspaceToHashTarget(elementId: string): void {
  const el = document.getElementById(elementId);
  if (!el) return;
  const main = getFounderWorkspaceScrollContainer();
  if (!main) {
    el.scrollIntoView({ block: "start", behavior: "auto" });
    return;
  }
  const mainRect = main.getBoundingClientRect();
  const elRect = el.getBoundingClientRect();
  const top =
    elRect.top - mainRect.top + main.scrollTop - PAYROLL_SCROLL_HEADER_CLEARANCE_PX;
  main.scrollTop = Math.max(0, top);
}

export function shouldUseFounderPayrollHashScroll(
  pathname: string,
  hash: string,
): boolean {
  return (
    pathname.startsWith("/admin/operations/staff/oversight") &&
    isFounderPayrollReviewHash(hash)
  );
}

export function applyFounderWorkspaceScrollForNavigation(input: {
  pathname: string;
  search: string;
  hash: string;
}): void {
  if (shouldUseFounderPayrollHashScroll(input.pathname, input.hash)) {
    scrollFounderWorkspaceToTop();
    scrollFounderWorkspaceToHashTarget(FOUNDER_PAYROLL_SECTION_ID);
    return;
  }
  scrollFounderWorkspaceToTop();
}