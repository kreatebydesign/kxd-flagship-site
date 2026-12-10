"use client";

import { useEffect } from "react";
import { FLAGSHIP_EXPERIENCE_CLASS } from "@/components/os/flagship";

const LEGACY_V2_CLASS = "kxd-signature-v2-experience";

/** Applies unified flagship shell + legacy sales V2 class for incremental migration. */
export function SignatureV2ShellAttacher({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    document.documentElement.classList.toggle(FLAGSHIP_EXPERIENCE_CLASS, enabled);
    document.documentElement.classList.toggle(LEGACY_V2_CLASS, enabled);
    document.documentElement.classList.remove("kxd-signature-experience");
    return () => {
      document.documentElement.classList.remove(FLAGSHIP_EXPERIENCE_CLASS);
      document.documentElement.classList.remove(LEGACY_V2_CLASS);
    };
  }, [enabled]);
  return null;
}