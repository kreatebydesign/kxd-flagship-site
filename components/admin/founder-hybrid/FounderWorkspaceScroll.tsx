"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { FOUNDER_HYBRID_SHELL_ENABLED } from "@/lib/admin/founder-hybrid/flags";
import {
  applyFounderWorkspaceScrollForNavigation,
} from "@/lib/admin/founder-hybrid/workspace-scroll";

function navSignature(pathname: string, search: string, hash: string): string {
  const q = search ? `?${search}` : "";
  return `${pathname}${q}${hash}`;
}

function FounderWorkspaceScrollInner() {
  const pathname = usePathname() ?? "";
  const searchParams = useSearchParams();
  const search = searchParams?.toString() ?? "";
  const lastSignature = useRef<string | null>(null);

  useLayoutEffect(() => {
    if (!FOUNDER_HYBRID_SHELL_ENABLED) return;
    if (typeof history !== "undefined" && "scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
  }, []);

  const applyForCurrentLocation = useCallback(
    (force: boolean) => {
      if (!FOUNDER_HYBRID_SHELL_ENABLED) return;
      const hash = window.location.hash;
      const signature = navSignature(pathname, search, hash);
      if (!force && lastSignature.current === signature) return;
      lastSignature.current = signature;

      applyFounderWorkspaceScrollForNavigation({ pathname, search, hash });

      requestAnimationFrame(() => {
        applyFounderWorkspaceScrollForNavigation({
          pathname,
          search,
          hash: window.location.hash,
        });
        requestAnimationFrame(() => {
          applyFounderWorkspaceScrollForNavigation({
            pathname,
            search,
            hash: window.location.hash,
          });
        });
      });
    },
    [pathname, search],
  );

  useLayoutEffect(() => {
    applyForCurrentLocation(lastSignature.current === null);
  }, [applyForCurrentLocation]);

  useEffect(() => {
    if (!FOUNDER_HYBRID_SHELL_ENABLED) return;
    const onHashOrPop = () => applyForCurrentLocation(true);
    window.addEventListener("hashchange", onHashOrPop);
    window.addEventListener("popstate", onHashOrPop);
    return () => {
      window.removeEventListener("hashchange", onHashOrPop);
      window.removeEventListener("popstate", onHashOrPop);
    };
  }, [applyForCurrentLocation]);

  return null;
}

/**
 * Persistent founder shell keeps `.kxd-os-app__main` mounted; reset scroll on every navigation.
 */
export function FounderWorkspaceScroll() {
  return (
    <Suspense fallback={null}>
      <FounderWorkspaceScrollInner />
    </Suspense>
  );
}

export { scrollFounderWorkspaceToTop as scrollFounderMainToTop } from "@/lib/admin/founder-hybrid/workspace-scroll";