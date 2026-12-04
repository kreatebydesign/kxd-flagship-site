"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { FLAGSHIP_EXPERIENCE_CLASS } from "./FlagshipExperienceAttacher";
import {
  FLAGSHIP_PREVIEW_COOKIE,
  FLAGSHIP_REVIEW_HUB_PATH,
  isFlagshipSupportedPath,
} from "@/lib/design-system/flagship-routes";

function readCookie(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie.split(";").some((c) => c.trim() === `${FLAGSHIP_PREVIEW_COOKIE}=1`);
}

function syncDocumentClass(on: boolean) {
  document.documentElement.classList.toggle(FLAGSHIP_EXPERIENCE_CLASS, on);
}

export function FlagshipPreviewBootstrap() {
  const pathname = usePathname() ?? "";
  const [active, setActive] = useState(false);

  useLayoutEffect(() => {
    const on = readCookie();
    syncDocumentClass(on);
    setActive(on);
  }, [pathname]);

  if (!active) return null;

  const supported = isFlagshipSupportedPath(pathname);

  return (
    <>
      <div className="kxd-flagship-isolated-strip" role="status">
        Isolated development · Flagship visual review ·{" "}
        <Link href={FLAGSHIP_REVIEW_HUB_PATH} className="kxd-flagship-isolated-strip__link">
          Review hub
        </Link>
      </div>
      {!supported ? (
        <div className="kxd-flagship-unsupported-banner" role="alert">
          This route is not yet certified for Flagship preview. Navigation and surfaces may mix Classic
          styling. Return to a supported experience from the review hub.
        </div>
      ) : null}
    </>
  );
}