import "@/design-system/agreement/kxd-agreement-document.css";
import "@/design-system/agreement/kxd-strategic-agreement-review.css";
import { AgreementDocumentBody } from "@/components/agreement/AgreementDocumentBody";
import { StrategicAgreementPublicationBody } from "@/components/strategic-agreement/StrategicAgreementPublicationBody";
import { strategicPublicationBodyNeedsTechnologyTable } from "@/lib/strategic-master-agreement/normalize-publication-body";
import { KxdAgreementDocument } from "@/components/agreement/KxdAgreementDocument";
import {
  composeStrategicMasterAgreementBody,
  composeStrategicMasterPreamble,
  composeStrategicScheduleBody,
} from "@/lib/strategic-master-agreement/compose-body";
import { DEVELOPMENT_GOVERNANCE_CATEGORY_LABELS } from "@/lib/strategic-master-agreement/types";
import type { StrategicMasterAgreementPackage } from "@/lib/strategic-master-agreement/types";
import type { ContractLifecyclePackage } from "@/lib/proposal-lifecycle/types";
import { resolveStrategicWorkspaceBanner } from "@/lib/strategic-master-agreement/workspace-presentation";
import { StrategicAgreementFounderToolbar } from "./StrategicAgreementFounderToolbar";
import { PrimalStrategicFounderWorkspace } from "./PrimalStrategicFounderWorkspace";

function fmtUsd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function AgreementDocSection(props: {
  id: string;
  label: string;
  body: string;
}) {
  return (
    <section
      id={props.id}
      className="kxd-os-commercial-panel-card kxd-os-agreement-review kxd-strategic-agreement__schedule-anchor"
      aria-label={props.label}
    >
      <div
        className="kxd-os-agreement-review__doc kxd-agreement-doc-card kxd-agreement-doc-island"
        tabIndex={0}
        role="document"
      >
        <div className="kxd-agreement-doc-card__scroll">
          <KxdAgreementDocument variant="workspace" eyebrow={props.label}>
            {strategicPublicationBodyNeedsTechnologyTable(props.body) ? (
              <StrategicAgreementPublicationBody text={props.body} variant="workspace" />
            ) : (
              <AgreementDocumentBody text={props.body} variant="workspace" />
            )}
          </KxdAgreementDocument>
        </div>
      </div>
    </section>
  );
}

function paymentStatusLabel(
  status: StrategicMasterAgreementPackage["commercial"]["installments"][number]["paymentStatus"],
): string {
  switch (status) {
    case "paid-verified-stripe":
      return "Paid (verified in Stripe)";
    case "stripe-draft-not-issued":
      return "Stripe draft — not issued";
    default:
      return "Proposed";
  }
}

export function StrategicMasterAgreementReview(props: {
  pkg: StrategicMasterAgreementPackage;
  clientFacingBody: string;
  pdfHref: string;
  documentHash?: string | null;
  showFounderConfidential?: boolean;
  founderConfidentialText?: string | null;
  backHref?: string | null;
  contractId?: number;
  clientId?: number;
  contractStatus?: string;
  lifecycle?: ContractLifecyclePackage;
  previewHref?: string | null;
}) {
  const { pkg, pdfHref } = props;
  const showFounderToolbar =
    props.contractId != null &&
    props.clientId != null &&
    props.lifecycle &&
    props.previewHref;
  const preamble =
    composeStrategicMasterPreamble(pkg) ||
    props.clientFacingBody.trim() ||
    composeStrategicMasterAgreementBody(pkg);
  const c = pkg.commercial;
  const workspaceBanner = resolveStrategicWorkspaceBanner({
    pkg,
    contractStatus: props.contractStatus,
    lifecycle: props.lifecycle,
  });

  return (
    <div className="kxd-strategic-agreement">
      <div className="kxd-strategic-agreement__workspace-banner" role="status">
        <span className="kxd-strategic-agreement__workspace-banner-mark">{workspaceBanner.mark}</span>
        <span className="kxd-strategic-agreement__workspace-banner-copy">{workspaceBanner.copy}</span>
      </div>
      <header className="kxd-strategic-agreement__header">
        <div className="kxd-strategic-agreement__header-main">
          <p className="kxd-strategic-agreement__eyebrow">{pkg.reviewStatusLabel}</p>
          <h1 className="kxd-strategic-agreement__page-title">{pkg.title}</h1>
          <p className="kxd-strategic-agreement__subtitle">
            {pkg.clientDisplayName} · Version {pkg.agreementVersion}
          </p>
        </div>
        {showFounderToolbar ? (
          <div className="kxd-strategic-agreement__header-actions">
            <StrategicAgreementFounderToolbar
              contractId={props.contractId!}
              clientId={props.clientId!}
              pkg={pkg}
              lifecycle={props.lifecycle!}
              contractStatus={props.contractStatus ?? "draft"}
              draftPdfHref={pdfHref}
              previewHref={props.previewHref!}
              primalSeedKey={pkg.seedKey}
            />
          </div>
        ) : null}
      </header>

      <nav className="kxd-strategic-agreement__nav-strip" aria-label="Agreement sections">
        <a href="#strategic-agreement-master">Master agreement</a>
        {pkg.schedules.map((s) => (
          <a key={s.id} href={`#strategic-schedule-${s.id}`}>
            Schedule {s.id}
          </a>
        ))}
        <a href="#strategic-software-framework">Software framework</a>
        {props.showFounderConfidential && pkg.seedKey?.includes("primal-motorsports") ? (
          <a href="#primal-founder-reconciliation">Reconciliation</a>
        ) : null}
      </nav>

      <details className="kxd-strategic-agreement__commercial-fold">
        <summary>Commercial summary</summary>
        <dl className="kxd-strategic-agreement__facts kxd-strategic-agreement__facts--compact">
          <div>
            <dt>Annual investment</dt>
            <dd className="kxd-os-tabular">{fmtUsd(c.annualStrategicServicesUsd)}</dd>
          </div>
          <div>
            <dt>Initial term</dt>
            <dd>{c.initialTermMonths} months</dd>
          </div>
          <div>
            <dt>Term</dt>
            <dd>
              {c.termStartDate} → {c.termEndDate}
            </dd>
          </div>
          <div>
            <dt>Development allocation</dt>
            <dd>Up to {c.initialDevelopmentAllocationHours} hours (first six months)</dd>
          </div>
        </dl>
        <p className="kxd-strategic-agreement__installments-note">
          Installment detail is in the commercial workspace and agreement schedules.
        </p>
      </details>

      <div className="kxd-strategic-agreement__body">
          {!showFounderToolbar ? (
            <div className="kxd-strategic-agreement__toolbar">
              <a href={pdfHref} className="kxd-os-btn kxd-os-btn--secondary" download>
                Download agreement PDF
              </a>
            </div>
          ) : null}

          <AgreementDocSection
            id="strategic-agreement-master"
            label="Master agreement"
            body={preamble}
          />

          {pkg.schedules.map((schedule) => (
            <AgreementDocSection
              key={schedule.id}
              id={`strategic-schedule-${schedule.id}`}
              label={`Schedule ${schedule.id}`}
              body={composeStrategicScheduleBody(schedule)}
            />
          ))}

          <section
            id="strategic-software-framework"
            className="kxd-strategic-agreement__framework kxd-strategic-agreement__schedule-anchor"
          >
            <h3>Software & services framework</h3>
            <ul>
              {pkg.softwareFramework.map((row) => (
                <li key={row.key}>{row.clientSummary}</li>
              ))}
            </ul>
            <p className="kxd-strategic-agreement__signing-note">
              Development work is classified for governance as:{" "}
              {pkg.developmentGovernance.categories
                .map((cat) => DEVELOPMENT_GOVERNANCE_CATEGORY_LABELS[cat])
                .join("; ")}
              .
            </p>
          </section>

          {props.showFounderConfidential && pkg.seedKey?.includes("primal-motorsports") ? (
            <div id="primal-founder-reconciliation">
              <PrimalStrategicFounderWorkspace pkg={pkg} />
            </div>
          ) : null}

          {props.showFounderConfidential ? (
            <section
              className="kxd-strategic-agreement__founder-panel"
              aria-label="Founder internal intelligence"
            >
              <p className="kxd-strategic-agreement__status">Founder confidential</p>
              {props.documentHash ? (
                <p className="kxd-strategic-agreement__hash">
                  Document hash (client-facing text):{" "}
                  <code>{props.documentHash}</code>
                </p>
              ) : null}
              {pkg.legalReviewBlockers?.length ? (
                <>
                  <h3 className="kxd-strategic-agreement__blockers-title">Legal-review blockers</h3>
                  <ul className="kxd-strategic-agreement__blockers">
                    {pkg.legalReviewBlockers.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </>
              ) : null}
              {props.founderConfidentialText ? (
                <pre>{props.founderConfidentialText}</pre>
              ) : null}
            </section>
          ) : null}
      </div>
    </div>
  );
}