"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

function scrollFounderMainToTop() {
  const main = document.querySelector(".kxd-os-app__main");
  if (main instanceof HTMLElement) {
    main.scrollTo({ top: 0, left: 0, behavior: "auto" });
    return;
  }
  window.scrollTo(0, 0);
}

/**
 * Primary founder sections should open at the top of the workspace scroll region.
 */
export function FounderWorkspaceScroll() {
  const pathname = usePathname() ?? "";
  const prevPath = useRef(pathname);

  useEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;
    scrollFounderMainToTop();
  }, [pathname]);

  return null;
}

export { scrollFounderMainToTop };