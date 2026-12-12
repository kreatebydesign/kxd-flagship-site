"use client";

import Link from "next/link";
import { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { normalizeFounderNavHref } from "@/lib/admin/founder-hybrid/navigation";
import { scrollFounderMainToTop } from "@/components/admin/founder-hybrid/FounderWorkspaceScroll";

function NavPendingAck() {
  const { pending } = useLinkStatus();
  return pending ? <span className="kxd-os-nav-ack" aria-hidden="true" /> : null;
}

type OperatorNavLinkProps = Omit<ComponentProps<typeof Link>, "prefetch"> & {
  children: ReactNode;
  /**
   * Same-document query navigation. Return true to prevent a full RSC refetch
   * when the destination is already in memory.
   */
  onSoftNavigate?: (href: string) => boolean;
};

export function OperatorNavLink({
  children,
  className,
  onSoftNavigate,
  onClick,
  href,
  ...rest
}: OperatorNavLinkProps) {
  const pathname = usePathname() ?? "";
  const resolvedHref =
    typeof href === "string" ? normalizeFounderNavHref(href) : href;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    if (typeof resolvedHref === "string" && !event.defaultPrevented) {
      const hashIdx = resolvedHref.indexOf("#");
      const pathOnly = hashIdx === -1 ? resolvedHref : resolvedHref.slice(0, hashIdx);
      if (pathOnly !== pathname) {
        scrollFounderMainToTop();
      }
    }
    if (!onSoftNavigate) return;
    const nextHref = typeof resolvedHref === "string" ? resolvedHref : String(resolvedHref);
    if (onSoftNavigate(nextHref)) {
      event.preventDefault();
    }
  };

  return (
    <Link href={resolvedHref} className={className} onClick={handleClick} prefetch {...rest}>
      <NavPendingAck />
      {children}
    </Link>
  );
}
