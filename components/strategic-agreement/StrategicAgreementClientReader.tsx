import type { ReactNode } from "react";
import { StrategicAgreementPublicationBody } from "@/components/strategic-agreement/StrategicAgreementPublicationBody";
import { KxdAgreementDocument } from "@/components/agreement/KxdAgreementDocument";
import "@/design-system/agreement/kxd-strategic-agreement-client.css";

export function StrategicAgreementClientReader(props: {
  title: string;
  clientDisplayName: string;
  agreementVersion: string;
  reviewStatusLabel: string;
  body: string;
  layout?: "desktop" | "mobile";
  pdfHref?: string;
  scheduleLinks?: Array<{ id: string; title: string }>;
  children?: ReactNode;
}) {
  const rootClass =
    props.layout === "mobile"
      ? "kxd-strat-client kxd-strat-client--preview-mobile"
      : "kxd-strat-client";

  return (
    <div className={rootClass}>
      <header className="kxd-strat-client__cover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/migrated-assets/brand/kxd-logo-transparent.png"
          alt="Kreate by Design"
          className="kxd-strat-client__logo"
          width={72}
          height={68}
        />
        <p className="kxd-strat-client__eyebrow">Strategic partnership agreement</p>
        <h1 className="kxd-strat-client__title">{props.title}</h1>
        <a href="#agreement-text" className="kxd-strat-client__meta" style={{ color: "#c2aa72" }}>
          Skip to agreement text
        </a>
        <div className="kxd-strat-client__rule" aria-hidden />
        <div className="kxd-strat-client__parties">
          <span>Kreate by Design</span>
          <span>{props.clientDisplayName}</span>
        </div>
        <p className="kxd-strat-client__meta">
          Version {props.agreementVersion} · {props.reviewStatusLabel}
        </p>
        {props.scheduleLinks?.length ? (
          <p className="kxd-strat-client__meta">
            This agreement includes Articles 1–12 and Schedules A–G (full publication text below).
          </p>
        ) : null}
        {props.pdfHref ? (
          <p style={{ marginTop: "0.75rem" }}>
            <a href={props.pdfHref} className="kxd-strat-client__btn" download>
              Download agreement PDF
            </a>
          </p>
        ) : null}
      </header>
      <div className="kxd-strat-client__doc-wrap" id="agreement-text">
        <div className="kxd-strat-client__doc-inner">
          <KxdAgreementDocument variant="signing" eyebrow="Agreement" showDocumentFooter={false}>
            <StrategicAgreementPublicationBody text={props.body} variant="signing" />
          </KxdAgreementDocument>
        </div>
      </div>
      {props.children}
    </div>
  );
}