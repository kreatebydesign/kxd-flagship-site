import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";
import type { SalesReviewManifest } from "./review-manifest";
import { normalizeStaffRole, staffRoleTitle } from "@/lib/staff/permissions";
import type { StaffRoleId } from "@/lib/staff/types";

export type WorkspaceReviewStaffProfile = {
  userId: number;
  displayName: string;
  roleTitle: string;
  workspaceLabel: string;
  previewHref: string;
};

export async function loadWorkspaceReviewProfiles(
  manifest: SalesReviewManifest | null,
): Promise<WorkspaceReviewStaffProfile[]> {
  if (!manifest) return [];

  const payload = await getPayload({ config });
  const out: WorkspaceReviewStaffProfile[] = [];

  const entries: Array<{
    userId: number;
    staffRole: StaffRoleId;
    workspaceLabel: string;
  }> = [
    {
      userId: manifest.users.bdsUserId,
      staffRole: "business_development_specialist",
      workspaceLabel: "Business Development",
    },
    {
      userId: manifest.users.cdsUserId,
      staffRole: "client_development_specialist",
      workspaceLabel: "Client Development",
    },
  ];

  for (const entry of entries) {
    try {
      const doc = await payload.findByID({
        collection: "users",
        id: entry.userId,
        depth: 0,
        overrideAccess: true,
      });
      const rawName = (doc as { displayName?: string }).displayName;
      const email = String((doc as { email?: string }).email ?? "");
      const displayName =
        typeof rawName === "string" && rawName.trim() ? rawName.trim() : email || "Teammate";
      const resolvedRole = normalizeStaffRole((doc as { staffRole?: string }).staffRole);
      const roleTitle = staffRoleTitle(resolvedRole ?? entry.staffRole);
      out.push({
        userId: entry.userId,
        displayName,
        roleTitle,
        workspaceLabel: entry.workspaceLabel,
        previewHref: "/admin/operations/staff/sales",
      });
    } catch {
      out.push({
        userId: entry.userId,
        displayName: "Isolated fixture",
        roleTitle: staffRoleTitle(entry.staffRole),
        workspaceLabel: entry.workspaceLabel,
        previewHref: "/admin/operations/staff/sales",
      });
    }
  }

  return out;
}