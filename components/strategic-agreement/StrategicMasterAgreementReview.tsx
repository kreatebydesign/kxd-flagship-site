import Link from "next/link";
import "@/design-system/agreement/kxd-agreement-document.css";
import "@/design-system/agreement/kxd-strategic-agreement-review.css";
import { AgreementDocumentBody } from "@/components/agreement/AgreementDocumentBody";
import { KxdAgreementDocument } from "@/components/agreement/KxdAgreementDocument";
import {
  composeStrategicMasterAgreementBody,
  composeStrategicMasterPreamble,
  composeStrategicScheduleBody,
} from "@/lib/strategic-master-agreement/compose-body";
import { DEVELOPMENT_GOVERNANCE_CATEGORY_LABELS } from "@/lib/strategic-master-agreement/types";
import type { StrategicMasterAgreementPackage } from "@/lib/strategic-master-agreement/types";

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
            <AgreementDocumentBody text={props.body} variant="workspace" />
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
}) {
  const { pkg, pdfHref } = props;
  const preamble =
    composeStrategicMasterPreamble(pkg) ||
    props.clientFacingBody.trim() ||
    composeStrategicMasterAgreementBody(pkg);
  const c = pkg.commercial;

  return (
    <div className="kxd-strategic-agreement">
      <div className="kxd-strategic-agreement__workspace-banner" role="status">
        Internal founder workspace — {pkg.reviewStatusLabel}. Not for client delivery or signature.
      </div>
      {props.backHref ? (
        <p className="kxd-os-commercial-muted" style={{ marginBottom: "0.75rem" }}>
          <Link href={props.backHref} className="kxd-os-link-quiet">
            ← Back to agreement workspace
          </Link>
        </p>
      ) : null}

      <div className="kxd-strategic-agreement__layout">
        <aside className="kxd-strategic-agreement__nav" aria-label="Agreement sections">
          <p className="kxd-strategic-agreement__nav-title">Navigate</p>
          <a href="#strategic-agreement-master">Master agreement</a>
          {pkg.schedules.map((s) => (
            <a key={s.id} href={`#strategic-schedule-${s.id}`}>
              Schedule {s.id}: {s.title}
            </a>
          ))}
          <a href="#strategic-software-framework">Software framework</a>
        </aside>

        <div>
          <div className="kxd-strategic-agreement__summary">
            <span className="kxd-strategic-agreement__status">{pkg.reviewStatusLabel}</span>
            <h2 style={{ margin: "0 0 0.35rem", fontWeight: 500 }}>{pkg.title}</h2>
            <p className="kxd-os-commercial-muted" style={{ margin: "0 0 0.85rem" }}>
              Prepared for {pkg.clientDisplayName} · Version {pkg.agreementVersion}
            </p>
            <dl className="kxd-strategic-agreement__facts">
              <div>
                <dt>Annual investment</dt>
                <dd>{fmtUsd(c.annualStrategicServicesUsd)}</dd>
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
                <dt>Installments</dt>
                <dd className="kxd-strategic-agreement__installments">
                  <ul>
                    {c.installments.map((inst) => (
                      <li key={inst.label}>
                        <strong>{inst.label}</strong>: {fmtUsd(inst.amountUsd)} —{" "}
                        {paymentStatusLabel(inst.paymentStatus)}
                        {inst.stripeInvoiceNumber
                          ? ` (${inst.stripeInvoiceNumber})`
                          : inst.stripeInvoiceId
                            ? ` (${inst.stripeInvoiceId})`
                            : ""}
                        . {inst.dueDescription}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div>
                <dt>Development allocation</dt>
                <dd>Up to {c.initialDevelopmentAllocationHours} hours (initial six months)</dd>
              </div>
            </dl>
          </div>

          <div className="kxd-strategic-agreement__toolbar">
            <a href={pdfHref} className="kxd-os-btn kxd-os-btn--secondary" download>
              Download agreement PDF
            </a>
            {!pkg.signingConfigured ? (
              <span className="kxd-strategic-agreement__signing-note">
                Electronic signature is not enabled for this draft.
              </span>
            ) : null}
          </div>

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
    </div>
  );
}