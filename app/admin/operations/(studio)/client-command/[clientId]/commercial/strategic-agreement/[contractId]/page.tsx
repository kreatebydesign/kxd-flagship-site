import { notFound } from "next/navigation";
import { OperationsShell } from "@/components/admin/operations/shared/OperationsShell";
import { FounderRecordChrome } from "@/components/admin/operations/shared/FounderRecordChrome";
import { StrategicMasterAgreementReview } from "@/components/strategic-agreement/StrategicMasterAgreementReview";
import { getPayloadAdminUser } from "@/lib/admin/auth";
import { staffActorFromUser } from "@/lib/staff";
import { isFounderOrAdmin } from "@/lib/staff/permissions";
import { resolveStrategicAgreementDocumentHashForContract } from "@/lib/strategic-master-agreement/document-hash";
import { loadStrategicMasterAgreementById } from "@/lib/strategic-master-agreement/load-contract";

export const dynamic = "force-dynamic";

export default async function StrategicAgreementReviewPage({
  params,
}: {
  params: Promise<{ clientId: string; contractId: string }>;
}) {
  const { clientId: clientIdParam, contractId: contractIdParam } = await params;
  const clientId = Number(clientIdParam);
  const contractId = Number(contractIdParam);
  if (!clientId || !contractId) notFound();

  const { requireOperatorClientPageAccess } = await import(
    "@/lib/staff/operator-client-access"
  );
  await requireOperatorClientPageAccess(clientId);

  const loaded = await loadStrategicMasterAgreementById(contractId, clientId);
  if (!loaded) notFound();

  const user = await getPayloadAdminUser();
  const actor = user ? staffActorFromUser(user) : null;
  const showFounder = Boolean(actor && isFounderOrAdmin(actor));

  const clientCommandPath = `/admin/operations/client-command/${clientId}`;
  const adminAgreementPath = `${clientCommandPath}/commercial/agreements/${contractId}`;
  const pdfHref = `/api/admin/operations/strategic-agreement/${contractId}/pdf`;
  const documentHash = resolveStrategicAgreementDocumentHashForContract({
    legalProvisions: { strategicMasterAgreement: loaded.pkg },
  });

  return (
    <OperationsShell activeId="clients" clientId={clientId} showQuickActions={false}>
      <FounderRecordChrome
        breadcrumbs={[
          { label: "Clients", href: "/admin/operations/clients" },
          { label: loaded.pkg.clientDisplayName, href: clientCommandPath },
          { label: "Commercial agreement", href: adminAgreementPath },
          { label: "Strategic agreement review" },
        ]}
      >
      <StrategicMasterAgreementReview
        pkg={loaded.pkg}
        clientFacingBody={loaded.clientFacingBody}
        pdfHref={pdfHref}
        documentHash={documentHash}
        showFounderConfidential={showFounder}
        founderConfidentialText={loaded.executiveNotes}
        backHref={adminAgreementPath}
        contractId={contractId}
        clientId={clientId}
        contractStatus={loaded.contractStatus}
        lifecycle={loaded.lifecycle}
        previewHref={`/admin/operations/client-command/${clientId}/commercial/strategic-agreement/${contractId}/preview`}
      />
      </FounderRecordChrome>
    </OperationsShell>
  );
}