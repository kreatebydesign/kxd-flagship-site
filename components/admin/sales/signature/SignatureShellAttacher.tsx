"use client";

import { useEffect } from "react";

const CLASS = "kxd-signature-experience";

export function SignatureShellAttacher({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    document.documentElement.classList.toggle(CLASS, enabled);
    return () => document.documentElement.classList.remove(CLASS);
  }, [enabled]);
  return null;
}