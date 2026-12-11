"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { FLAGSHIP_EXPERIENCE_CLASS } from "./FlagshipExperienceAttacher";
import {
  FLAGSHIP_CLASSIC_PREVIEW_COOKIE,
  FLAGSHIP_PREVIEW_COOKIE,
  FLAGSHIP_REVIEW_HUB_PATH,
  isFlagshipSupportedPath,
} from "@/lib/design-system/flagship-routes";

function readIsolatedDevMeta(): boolean {
  if (typeof document === "undefined") return false;
  return (
    document.querySelector('meta[name="kxd-isolated-dev"]')?.getAttribute("content") === "1"
  );
}

function cookieVal(name: string): string | null {
  if (typeof document === "undefined") return null;
  const parts = document.cookie.split(";");
  for (const part of parts) {
    const p = part.trim();
    if (p.startsWith(`${name}=`)) return p.slice(name.length + 1);
  }
  return null;
}

function readFlagshipActive(): boolean {
  if (typeof document === "undefined") return false;
  if (document.documentElement.classList.contains(FLAGSHIP_EXPERIENCE_CLASS)) return true;
  const preview = cookieVal(FLAGSHIP_PREVIEW_COOKIE);
  if (preview === "0") return false;
  if (preview === "1") return true;
  if (cookieVal(FLAGSHIP_CLASSIC_PREVIEW_COOKIE) === "1") return false;
  return readIsolatedDevMeta();
}

function syncDocumentClass(on: boolean) {
  document.documentElement.classList.toggle(FLAGSHIP_EXPERIENCE_CLASS, on);
}

export function FlagshipPreviewBootstrap() {
  const pathname = usePathname() ?? "";
  const [active, setActive] = useState(false);

  useLayoutEffect(() => {
    const on = readFlagshipActive();
    syncDocumentClass(on);
    setActive(on);
  }, [pathname]);

  if (!active || !readIsolatedDevMeta()) return null;

  const supported = isFlagshipSupportedPath(pathname);

  return !supported ? (
    <div className="kxd-flagship-unsupported-banner" role="status">
      This page is not yet aligned with the shared KXD shell.{" "}
      <Link href={FLAGSHIP_REVIEW_HUB_PATH} className="kxd-flagship-isolated-strip__link">
        Workspace Review
      </Link>
    </div>
  ) : null;
}