"use client";

import type { ReactNode } from "react";
import { CommandPalette } from "@/components/admin/operations/command-search";
import { ActivityCenter } from "@/components/admin/operations/activity";
import { QuickCreateHost } from "@/components/admin/executive-workspace/QuickCreateHost";
import { WorkComposerHost } from "@/components/admin/work/composer";

/**
 * Universal operator systems for the product shell (search, create, activity).
 * Mount once inside KxdProductAppShell.
 */
export function KxdProductWorkspaceHost({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <CommandPalette />
      <ActivityCenter hideTrigger />
      <QuickCreateHost />
      <WorkComposerHost />
    </>
  );
}