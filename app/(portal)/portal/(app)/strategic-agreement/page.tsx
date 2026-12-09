import { redirect } from "next/navigation";
import { KxdEmptyState, KxdPage } from "@/components/os";
import { StrategicMasterAgreementReview } from "@/components/strategic-agreement/StrategicMasterAgreementReview";
import { ClientHqPageHero } from "@/components/client-hq/ClientHqPageHero";
import { resolveExperienceProfile } from "@/lib/ces/server";
import { getPortalSession } from "@/lib/portal/session";
import { loadPortalStrategicMasterAgreement } from "@/lib/strategic-master-agreement/load-contract";

export const dynamic = "force-dynamic";

export default async function PortalStrategicAgreementPage() {
  const session = await getPortalSession();
  if (!session) redirect("/portal/login");

  await resolveExperienceProfile(session);

  const loaded = await loadPortalStrategicMasterAgreement(session.clientId);
  if (!loaded) {
    return (
      <KxdPage className="kxd-os-page--ops kxd-portal-commercial">
        <ClientHqPageHero
          eyebrow="Engagement"
          title="Strategic agreement"
          lead="Your agreement will appear here when it is ready for review."
        />
        <KxdEmptyState
          title="Not available yet"
          description="This workspace does not have an agreement ready for client review."
        />
      </KxdPage>
    );
  }

  return (
    <KxdPage className="kxd-os-page--ops kxd-portal-commercial">
      <ClientHqPageHero
        eyebrow="Engagement"
        title="Strategic agreement"
        lead="Review the complete agreement and schedules before execution."
      />
      <StrategicMasterAgreementReview
        pkg={loaded.pkg}
        clientFacingBody={loaded.clientFacingBody}
        pdfHref={`/api/portal/strategic-agreement/pdf?contractId=${loaded.contractId}`}
      />
    </KxdPage>
  );
}