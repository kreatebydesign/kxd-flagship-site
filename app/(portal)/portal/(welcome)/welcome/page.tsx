import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CesPortalWelcome } from "@/components/ces/portal/CesPortalWelcome";
import { resolveExperienceProfile } from "@/lib/ces/server";
import {
  PRIMAL_BUSINESS_MGMT_DEST_COOKIE,
  PRIMAL_BUSINESS_MGMT_SESSION_COOKIE,
  normalizePrimalManagementDestPath,
} from "@/lib/portal/primal-management-bridge";
import { getPortalSession } from "@/lib/portal/session";
import { completePortalWelcome, needsPortalWelcome } from "@/lib/portal/welcome";

export const dynamic = "force-dynamic";

export default async function PortalWelcomePage() {
  const session = await getPortalSession();
  if (!session) redirect("/portal/login");

  const cookieStore = await cookies();
  const primalMgmtSession =
    cookieStore.get(PRIMAL_BUSINESS_MGMT_SESSION_COOKIE)?.value === "1";
  const destPath = normalizePrimalManagementDestPath(
    cookieStore.get(PRIMAL_BUSINESS_MGMT_DEST_COOKIE)?.value,
  );

  if (primalMgmtSession && needsPortalWelcome(session)) {
    await completePortalWelcome(session.portalUserId);
    redirect(destPath ?? "/portal/calendar");
  }

  if (!needsPortalWelcome(session)) {
    redirect(destPath ?? "/portal");
  }

  const profile = await resolveExperienceProfile(session);

  return (
    <CesPortalWelcome
      profile={profile}
      clientName={session.clientName}
      websiteUrl={profile.identity.websiteUrl}
      continuePath={primalMgmtSession ? (destPath ?? "/portal/calendar") : "/portal"}
    />
  );
}
