import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CesProfileProvider } from "@/components/ces/providers/CesProfileProvider";
import { KxdSignatureArmingInline } from "@/components/ces/portal/KxdSignatureArmingInline";
import { ClientHqAppShell } from "@/components/client-hq/ClientHqAppShell";
import { resolveExperienceProfile } from "@/lib/ces/server";
import { resolvePortalHomeShell } from "@/lib/ces/modules/home";
import { resolvePortalAccountContext } from "@/lib/portal/account-context";
import { resolvePortalBillingNavAvailable } from "@/lib/portal/billing/load";
import { resolvePortalCommercialNavAvailable } from "@/lib/portal/commercial";
import { resolvePortalWebsiteEditorUrl } from "@/lib/portal/website-editor";
import { getPortalEditionBranding } from "@/lib/portal/nav";
import { canAccessDonYourSpace } from "@/lib/portal/don-your-space";
import { PrimalManagementBridgeBar } from "@/components/portal/PrimalManagementBridgeBar";
import {
  PRIMAL_BUSINESS_MGMT_RETURN_COOKIE,
  PRIMAL_BUSINESS_MGMT_SESSION_COOKIE,
  resolvePrimalBusinessManagementReturnUrl,
} from "@/lib/portal/primal-management-bridge";
import { getPortalSession } from "@/lib/portal/session";
import { cookies } from "next/headers";
import { completePortalWelcome, needsPortalWelcome } from "@/lib/portal/welcome";
import { userRequiresSecurityEnrollment } from "@/lib/portal/identity/mfa-store";
import {
  isRobinColeClient,
  ROBIN_COLE_APPLE_ICON_SRC,
  ROBIN_COLE_FAVICON_SRC,
  ROBIN_COLE_LOGO_SRC,
} from "@/lib/ces/profile/robin-cole";
import "../../../../design-system/os/styles/kxd-os.css";
import "../../../../design-system/ces/styles/kxd-ces.css";

export async function generateMetadata(): Promise<Metadata> {
  const session = await getPortalSession();
  // Partners never mount Client HQ / CES — avoid PORTAL_PARTNER_NO_CES in metadata.
  if (!session || session.accessMode === "partner" || session.clientId <= 0) {
    return { title: "Your partnership" };
  }
  const clientName = session.clientName?.trim();
  const profile = await resolveExperienceProfile(session);
  const logoUrl = profile?.identity.logoUrl?.trim() || null;
  const robin = isRobinColeClient({
    clientSlug: profile?.identity.clientSlug,
    clientName: profile?.identity.clientName ?? clientName,
  });

  const icons: Metadata["icons"] = logoUrl
    ? {
        icon: [{ url: logoUrl }],
        apple: [{ url: logoUrl }],
      }
    : robin
      ? {
          icon: [
            { url: ROBIN_COLE_FAVICON_SRC, sizes: "any" },
            { url: ROBIN_COLE_LOGO_SRC, type: "image/png", sizes: "48x48" },
          ],
          apple: [{ url: ROBIN_COLE_APPLE_ICON_SRC, sizes: "180x180", type: "image/png" }],
        }
      : undefined;

  return {
    title: clientName || "Your partnership",
    ...(icons ? { icons } : {}),
  };
}

export default async function PortalAppLayout({ children }: { children: React.ReactNode }) {
  const session = await getPortalSession();
  if (!session) redirect("/portal/login");

  // Partner sessions never mount Client HQ / CES.
  if (session.accessMode === "partner" || session.clientId <= 0) {
    redirect(session.accessMode === "partner" ? "/portal/partner" : "/portal/login");
  }

  const cookieStore = await cookies();
  const primalMgmtSession =
    cookieStore.get(PRIMAL_BUSINESS_MGMT_SESSION_COOKIE)?.value === "1";

  // Operator preview skips client MFA enrollment and welcome rituals.
  if (!session.isOperatorPreview) {
    if (await userRequiresSecurityEnrollment(session.portalUserId)) {
      redirect("/portal/security/enroll");
    }

    if (primalMgmtSession && needsPortalWelcome(session)) {
      await completePortalWelcome(session.portalUserId);
    } else if (!primalMgmtSession && needsPortalWelcome(session)) {
      redirect("/portal/welcome");
    }
  }

  const [experienceProfile, editionBranding, accountContext, billingNavAvailable, commercialNavAvailable, websiteEditorUrl] =
    await Promise.all([
      resolveExperienceProfile(session),
      Promise.resolve(getPortalEditionBranding()),
      session.isOperatorPreview
        ? Promise.resolve(null)
        : resolvePortalAccountContext(session),
      resolvePortalBillingNavAvailable(session),
      resolvePortalCommercialNavAvailable(session.clientId),
      resolvePortalWebsiteEditorUrl(session.clientId),
    ]);

  const yourSpaceNavAvailable = canAccessDonYourSpace({
    session,
    accountContext,
  });

  const signatureArmingEnabled = !session.isOperatorPreview && session.clientId > 0;

  const primalMgmtReturn =
    cookieStore.get(PRIMAL_BUSINESS_MGMT_RETURN_COOKIE)?.value?.trim() ||
    resolvePrimalBusinessManagementReturnUrl() ||
    "";

  return (
    <CesProfileProvider
      profile={experienceProfile}
      shell={resolvePortalHomeShell(experienceProfile)}
    >
      <KxdSignatureArmingInline clientId={session.clientId} enabled={signatureArmingEnabled} />
      {primalMgmtSession && primalMgmtReturn ? (
        <PrimalManagementBridgeBar returnUrl={primalMgmtReturn} />
      ) : null}
      <ClientHqAppShell
        companyName={session.clientName}
        editionBranding={editionBranding}
        experienceProfile={experienceProfile}
        accountSwitcher={accountContext?.switcher ?? null}
        portfolioNavAvailable={
          Boolean(
            accountContext?.portfolioAccessAvailable &&
              accountContext?.switchingAvailable,
          )
        }
        yourSpaceNavAvailable={yourSpaceNavAvailable}
        billingNavAvailable={billingNavAvailable}
        commercialNavAvailable={commercialNavAvailable}
        websiteEditorUrl={websiteEditorUrl}
        portalMemberEmail={session.email}
        suppressPrimalOperationalDeepLinks={primalMgmtSession}
        operatorPreview={
          session.isOperatorPreview
            ? {
                clientId: session.clientId,
                clientName: session.clientName,
                mode:
                  session.operatorPreview?.mode === "staff-test"
                    ? "staff-test"
                    : "preview",
              }
            : null
        }
      >
        <div key={`portal-client-${session.clientId}`}>{children}</div>
      </ClientHqAppShell>
    </CesProfileProvider>
  );
}
