import type { ReactNode } from "react";
import Link from "next/link";
import { fmtWorkspaceDate } from "@/lib/executive-client-workspace/theme";
import {
  documentKindLabel,
  formatCommercialStatus,
  formatPaymentMethodLabel,
} from "@/lib/client-command/commercial/map-agreement";
import { commercialWorkspaceHref } from "@/lib/client-command/commercial/sections";
import type { DirectAgreementTerms } from "@/lib/direct-agreement/types";
import type { ContractLifecyclePackage } from "@/lib/proposal-lifecycle/types";
import { WorkspaceEmpty } from "@/components/admin/operations/client-workspace/WorkspacePrimitives";
import { CommercialStatusBadge, statusTone } from "./CommercialStatusBadge";
import { CommercialLifecyclePanel } from "./CommercialLifecyclePanel";
import { resolveAgreementPaymentStatusLabel } from "@/lib/client-command/commercial/payment-status-display";
import { splitChecklistItems } from "./presentation";
import { resolveAgreementAmountKpi } from "@/lib/client-command/commercial/resolve-agreement-amount-kpi";
import { resolvePrimaryAgreementDocumentRef } from "@/lib/client-command/commercial/resolve-document-refs";
import { canGenerateCourtesyBrandedRestatement } from "@/lib/direct-agreement";
import {
  resolveDirectAgreementExecutionPresentation,
  resolveDirectAgreementSigningIntegrityMessage,
} from "@/lib/admin/direct-agreement-execution-state";
import { GenerateBrandedRestatementAction } from "./GenerateBrandedRestatementAction";
import { CommercialAgreementReviewSection } from "./CommercialAgreementReviewSection";

export function CommercialAgreementDetail(props: {
  clientId: number;
  clientName: string;
  contractId: number;
  title: string;
  contractStatus: string;
  agreementSource: string | null;
  pkg: ContractLifecyclePackage;
  daTerms: DirectAgreementTerms | null;
  blockers: Array<{ code: string; message: string }>;
  defaultRecipientName: string;
  defaultRecipientEmail: string;
  clientFacingAgreementBody: string;
  strategicReviewHref?: string | null;
}) {
  const {
    clientId,
    clientName,
    contractId,
    title,
    contractStatus,
    agreementSource,
    pkg,
    daTerms,
    blockers,
    defaultRecipientName,
    defaultRecipientEmail,
    clientFacingAgreementBody,
    strategicReviewHref,
  } = props;

  const hasAgreementReview = clientFacingAgreementBody.trim().length > 0;

  const status = pkg.commercialStatus || contractStatus;
  const statusLabel = formatCommercialStatus(status);
  const terms = pkg.structuredPaymentTerms;
  const docs = pkg.documentRefs ?? [];
  const primaryDoc = resolvePrimaryAgreementDocumentRef(docs);

  const commercialAmountKpi = resolveAgreementAmountKpi({
    daTerms,
    structuredPaymentTerms: terms,
  });

  const paymentStatusLabel = resolveAgreementPaymentStatusLabel(pkg, status);

  const termLabel =
    daTerms?.serviceStartDate != null
      ? `${fmtWorkspaceDate(daTerms.serviceStartDate)}${
          daTerms.serviceEndDate ? ` → ${fmtWorkspaceDate(daTerms.serviceEndDate)}` : ""
        }`
      : "—";

  const hoursLabel =
    daTerms?.capacityHoursPerMonth != null
      ? `${daTerms.capacityHoursPerMonth} / month`
      : "—";

  const serviceItems = splitChecklistItems(daTerms?.includedServices);
  const exclusionItems = splitChecklistItems(daTerms?.exclusions);
  const auth = pkg.paymentAuthorization;
  const directExecution = resolveDirectAgreementExecutionPresentation({
    agreementSource,
    commercialStatus: pkg.commercialStatus ?? null,
    pkg,
    signingIntegrityMessage: resolveDirectAgreementSigningIntegrityMessage(pkg),
  });

  return (
    <div className="kxd-os-commercial-detail">
      <div className="kxd-os-commercial-detail__crumbs">
        <Link
          href={commercialWorkspaceHref(clientId, "agreements")}
          className="kxd-os-link-quiet"
        >
          ← Commercial · Agreements
        </Link>
      </div>

      <header className="kxd-os-commercial-detail__header">
        <div>
          <p className="kxd-os-eyebrow">Agreement</p>
          <h1 className="kxd-os-commercial-detail__title">{title}</h1>
          <p className="kxd-os-commercial-detail__sub">
            {clientName}
            {" · "}
            {agreementSource === "strategic-master-agreement"
              ? "Strategic master agreement"
              : agreementSource === "direct-agreement"
                ? "Direct Agreement"
                : "From proposal"}
          </p>
        </div>
        <div className="kxd-os-commercial-detail__header-actions">
          <CommercialStatusBadge label={statusLabel} tone={statusTone(statusLabel)} />
          {strategicReviewHref ? (
            <Link href={strategicReviewHref} className="kxd-os-btn kxd-os-btn--primary">
              Premium agreement review
            </Link>
          ) : null}
          {hasAgreementReview ? (
            <a
              href={strategicReviewHref ? strategicReviewHref : "#review-agreement"}
              className={strategicReviewHref ? "kxd-os-btn kxd-os-btn--secondary" : "kxd-os-btn kxd-os-btn--primary"}
            >
              {strategicReviewHref ? "Quick text preview" : "Review Agreement"}
            </a>
          ) : null}
        </div>
      </header>

      <div className="kxd-os-commercial-kpi-grid">
        <Kpi label="Agreement" value={title} />
        <Kpi
          label="Status"
          valueNode={<CommercialStatusBadge label={statusLabel} tone={statusTone(statusLabel)} />}
        />
        <Kpi label={commercialAmountKpi.label} value={commercialAmountKpi.value} emphasize />
        <Kpi label="Payment status" value={paymentStatusLabel} />
        <Kpi label="Service term" value={termLabel} />
        <Kpi label="Included hours" value={hoursLabel} />
      </div>

      <div className="kxd-os-commercial-detail__grid">
        <div className="kxd-os-commercial-detail__main">
          {hasAgreementReview ? (
            <CommercialAgreementReviewSection
              title={title}
              clientFacingBody={clientFacingAgreementBody}
            />
          ) : null}

          {daTerms ? (
            <div className="kxd-os-commercial-stack">
              <section className="kxd-os-commercial-panel-card">
                <h3>Scope</h3>
                <p className="kxd-os-commercial-prose">{daTerms.scope || "—"}</p>
              </section>

              <section className="kxd-os-commercial-panel-card">
                <h3>Included services</h3>
                {serviceItems.length ? (
                  <ul className="kxd-os-commercial-checklist">
                    {serviceItems.map((item) => (
                      <li key={item}>
                        <span className="kxd-os-commercial-checklist__mark" aria-hidden>
                          ✓
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <WorkspaceEmpty message="No included services listed." />
                )}
              </section>

              <section className="kxd-os-commercial-panel-card">
                <h3>Limits & exclusions</h3>
                {exclusionItems.length ? (
                  <ul className="kxd-os-commercial-checklist kxd-os-commercial-checklist--muted">
                    {exclusionItems.map((item) => (
                      <li key={item}>
                        <span className="kxd-os-commercial-checklist__mark" aria-hidden>
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="kxd-os-commercial-prose">{daTerms.exclusions || "—"}</p>
                )}
                <p className="kxd-os-commercial-muted">
                  Rollover:{" "}
                  {daTerms.rolloverPolicy === "none"
                    ? "No automatic rollover"
                    : "Manual approval"}
                  {daTerms.revisionAllowance
                    ? ` · Revisions: ${daTerms.revisionAllowance}`
                    : ""}
                </p>
              </section>

              <section className="kxd-os-commercial-panel-card">
                <h3>Payment terms</h3>
                <p className="kxd-os-commercial-prose">{daTerms.paymentTerms || "—"}</p>
                <p className="kxd-os-commercial-muted">
                  Method:{" "}
                  {formatPaymentMethodLabel(auth?.cardBrand, auth?.cardLast4)}
                </p>
              </section>
            </div>
          ) : !hasAgreementReview ? (
            <section className="kxd-os-commercial-panel-card">
              <h3>Agreement terms</h3>
              <WorkspaceEmpty message="No agreement text is available on this record yet." />
            </section>
          ) : null}

          <section className="kxd-os-commercial-panel-card" id="documents">
            <h3>Documents</h3>
            {!docs.length ? (
              <WorkspaceEmpty message="No filed documents yet." />
            ) : (
              <div className="kxd-os-commercial-doc-grid">
                {docs.map((d) => (
                  <article key={`${d.kind}-${d.id}`} className="kxd-os-commercial-doc-card">
                    <div className="kxd-os-commercial-doc-card__top">
                      <span className="kxd-os-commercial-doc-card__type">
                        {documentKindLabel(d.kind)}
                      </span>
                      <span className="kxd-os-commercial-doc-card__ver">v{d.version}</span>
                    </div>
                    <p className="kxd-os-commercial-doc-card__date">
                      {d.generatedAt ? fmtWorkspaceDate(d.generatedAt) : "—"}
                    </p>
                    <div className="kxd-os-commercial-doc-card__actions">
                      <a
                        href={`/api/admin/commercial-documents/${d.id}/download?disposition=inline`}
                        className="kxd-os-btn kxd-os-btn--ghost kxd-os-btn--sm"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Preview
                      </a>
                      <a
                        href={`/api/admin/commercial-documents/${d.id}/download`}
                        className="kxd-os-btn kxd-os-btn--ghost kxd-os-btn--sm"
                      >
                        Download
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
            {docs.length > 1 ? (
              <p className="kxd-os-commercial-muted" style={{ marginTop: "0.75rem" }}>
                Version history is preserved as separate immutable documents.
              </p>
            ) : null}
          </section>
        </div>

        <aside className="kxd-os-commercial-detail__aside">
          <section className="kxd-os-commercial-panel-card">
            <h3>Quick actions</h3>
            <div className="kxd-os-commercial-action-grid">
              {primaryDoc ? (
                <>
                  <a
                    href={`/api/admin/commercial-documents/${primaryDoc.id}/download?disposition=inline`}
                    className="kxd-os-btn"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Preview agreement
                  </a>
                  <a
                    href={`/api/admin/commercial-documents/${primaryDoc.id}/download`}
                    className="kxd-os-btn kxd-os-btn--ghost"
                  >
                    Download PDF
                  </a>
                </>
              ) : null}
              <Link
                href={commercialWorkspaceHref(clientId, "timeline")}
                className="kxd-os-btn kxd-os-btn--ghost"
              >
                Timeline
              </Link>
              <Link
                href={commercialWorkspaceHref(clientId, "payments")}
                className="kxd-os-btn kxd-os-btn--ghost"
              >
                Payments
              </Link>
              {canGenerateCourtesyBrandedRestatement({
                agreementSource,
                commercialStatus: pkg.commercialStatus ?? null,
                hasExternalAcceptance: Boolean(pkg.externalAcceptance),
                hasExecutedCertificate: Boolean(pkg.executedCertificate),
              }) ? (
                <GenerateBrandedRestatementAction contractId={contractId} />
              ) : null}
              <a href="#lifecycle" className="kxd-os-btn kxd-os-btn--ghost">
                Record acceptance
              </a>
              <a href="#lifecycle" className="kxd-os-btn kxd-os-btn--ghost">
                Authorization
              </a>
              <a href="#lifecycle" className="kxd-os-btn kxd-os-btn--ghost">
                Activate service
              </a>
            </div>
          </section>

          <section className="kxd-os-commercial-panel-card">
            <h3>Commercial status</h3>
            <div className="kxd-os-commercial-status-stack">
              <div>
                <span className="kxd-os-commercial-summary-card__label">Agreement</span>
                <div>
                  <CommercialStatusBadge label={statusLabel} tone={statusTone(statusLabel)} />
                </div>
              </div>
              <div>
                <span className="kxd-os-commercial-summary-card__label">Payment</span>
                <p className="kxd-os-commercial-status-stack__value">{paymentStatusLabel}</p>
              </div>
              <div>
                <span className="kxd-os-commercial-summary-card__label">Service</span>
                <p className="kxd-os-commercial-status-stack__value">
                  {status === "active" ? "Active" : "Not activated"}
                </p>
              </div>
            </div>
          </section>

          {pkg.externalAcceptance ? (
            <section className="kxd-os-commercial-panel-card kxd-os-commercial-panel-card--accent">
              <h3>Acceptance</h3>
              <p className="kxd-os-commercial-callout">
                Externally recorded — not an electronic signature
              </p>
              <dl className="kxd-os-commercial-kv">
                <div>
                  <dt>Accepted by</dt>
                  <dd>{pkg.externalAcceptance.acceptedBy}</dd>
                </div>
                <div>
                  <dt>Method</dt>
                  <dd>{pkg.externalAcceptance.method}</dd>
                </div>
                <div>
                  <dt>Date</dt>
                  <dd>{fmtWorkspaceDate(pkg.externalAcceptance.acceptedAt)}</dd>
                </div>
              </dl>
              {pkg.externalAcceptance.evidenceNotes ? (
                <p className="kxd-os-commercial-notes">
                  <strong>Evidence</strong>
                  <br />
                  {pkg.externalAcceptance.evidenceNotes}
                </p>
              ) : null}
            </section>
          ) : (
            <section className="kxd-os-commercial-panel-card">
              <h3>Acceptance</h3>
              <p className="kxd-os-commercial-muted">
                No acceptance recorded yet. Use Lifecycle controls below to sign as KXD and prepare
                a secure client signing link for electronic execution.
              </p>
              <p className="kxd-os-commercial-muted">
                Record external acceptance only if the client accepted outside KXD OS.
              </p>
            </section>
          )}

          <div id="lifecycle">
            <CommercialLifecyclePanel
              contractId={contractId}
              contractStatus={contractStatus}
              agreementSource={agreementSource}
              commercialStatus={pkg.commercialStatus ?? null}
              hasOperatorSignature={Boolean(pkg.operatorSignature)}
              hasClientSignature={Boolean(pkg.clientSignature)}
              hasExternalAcceptance={Boolean(pkg.externalAcceptance)}
              onboardingEligible={Boolean(pkg.onboardingEligible)}
              launchedClientId={
                typeof pkg.launchHandoff?.launchedClientId === "number"
                  ? pkg.launchHandoff.launchedClientId
                  : null
              }
              blockers={blockers}
              defaultRecipientName={defaultRecipientName}
              defaultRecipientEmail={defaultRecipientEmail}
              documentRefs={docs.map((d) => ({ id: d.id, kind: d.kind }))}
              externalAcceptanceSummary={
                pkg.externalAcceptance
                  ? `Externally recorded: ${pkg.externalAcceptance.acceptedBy} via ${pkg.externalAcceptance.method} on ${pkg.externalAcceptance.acceptedAt}. Not an electronic signature.`
                  : null
              }
              authorizationSummary={
                auth
                  ? {
                      authorizedBy: auth.authorizedBy,
                      method: auth.authorizationMethod,
                      authorizedAt: auth.authorizedAt,
                      amountCents: auth.amountAuthorizedCents,
                      notes: auth.evidenceNotes,
                      cardBrand: auth.cardBrand ?? null,
                      cardLast4: auth.cardLast4 ?? null,
                    }
                  : null
              }
              directExecution={directExecution}
              signingTokenPrefix={pkg.signingTokenPrefix ?? null}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}

function Kpi({
  label,
  value,
  valueNode,
  emphasize,
}: {
  label: string;
  value?: string;
  valueNode?: ReactNode;
  emphasize?: boolean;
}) {
  return (
    <div
      className={`kxd-os-commercial-kpi${emphasize ? " kxd-os-commercial-kpi--emphasize" : ""}`}
    >
      <span className="kxd-os-commercial-kpi__label">{label}</span>
      {valueNode ?? (
        <span className="kxd-os-commercial-kpi__value" title={value}>
          {value}
        </span>
      )}
    </div>
  );
}
