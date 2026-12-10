"use client";

import { useEffect, useSyncExternalStore } from "react";

export const FLAGSHIP_EXPERIENCE_CLASS = "kxd-flagship-experience";

function subscribe(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => obs.disconnect();
}

function getSnapshot() {
  return document.documentElement.classList.contains(FLAGSHIP_EXPERIENCE_CLASS);
}

function getServerSnapshot() {
  return false;
}

export function useFlagshipExperienceActive(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function FlagshipExperienceAttacher({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    document.documentElement.classList.toggle(FLAGSHIP_EXPERIENCE_CLASS, enabled);
    return () => document.documentElement.classList.remove(FLAGSHIP_EXPERIENCE_CLASS);
  }, [enabled]);
  return null;
}