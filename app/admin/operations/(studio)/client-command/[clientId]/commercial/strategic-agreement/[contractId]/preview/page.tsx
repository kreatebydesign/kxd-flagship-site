import { notFound } from "next/navigation";
import Link from "next/link";
import { OperationsShell } from "@/components/admin/operations/shared/OperationsShell";
import { StrategicAgreementClientReader } from "@/components/strategic-agreement/StrategicAgreementClientReader";
import { loadStrategicMasterAgreementById } from "@/lib/strategic-master-agreement/load-contract";
import { resolveStrategicClientReviewStatusLabel } from "@/lib/strategic-master-agreement/workspace-presentation";

export const dynamic = "force-dynamic";

export default async function StrategicAgreementClientPreviewPage({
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

  const reviewHref = `/admin/operations/client-command/${clientId}/commercial/strategic-agreement/${contractId}`;
  const pdfHref = `/api/admin/operations/strategic-agreement/${contractId}/pdf`;
  const body = loaded.clientFacingBody.trim();
  if (!body) notFound();

  const reviewStatusLabel = resolveStrategicClientReviewStatusLabel({
    pkg: loaded.pkg,
    contractStatus: loaded.contractStatus,
  });
  const scheduleLinks = loaded.pkg.schedules.map((schedule) => ({
    id: schedule.id,
    title: schedule.title,
  }));

  const readerProps = {
    title: loaded.pkg.title,
    clientDisplayName: loaded.pkg.clientDisplayName,
    agreementVersion: loaded.pkg.agreementVersion,
    reviewStatusLabel,
    body,
    pdfHref,
    scheduleLinks,
  };

  return (
    <OperationsShell activeId="clients" clientId={clientId}>
      <header style={{ marginBottom: "1rem" }}>
        <Link href={reviewHref} className="kxd-os-link-quiet">
          ← Back to founder agreement review
        </Link>
        <p className="kxd-os-commercial-muted" style={{ marginTop: "0.5rem" }}>
          Client preview — matches client signing text and canonical PDF (Schedules A–G included).
          Founder confidential notes and pre-execution reconciliation are excluded.
        </p>
      </header>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "1.25rem",
          alignItems: "start",
        }}
      >
        <div>
          <p className="kxd-os-commercial-muted" style={{ marginBottom: "0.5rem" }}>
            Desktop
          </p>
          <StrategicAgreementClientReader {...readerProps} layout="desktop" />
        </div>
        <div>
          <p className="kxd-os-commercial-muted" style={{ marginBottom: "0.5rem" }}>
            Mobile
          </p>
          <StrategicAgreementClientReader {...readerProps} layout="mobile" />
        </div>
      </div>
    </OperationsShell>
  );
}