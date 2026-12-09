"use client";

import { useState } from "react";
import type { ContractLifecyclePackage } from "@/lib/proposal-lifecycle/types";
import type { StrategicMasterAgreementPackage } from "@/lib/strategic-master-agreement/types";
import { explainPrimalStrategicSigningUnavailable } from "@/lib/strategic-master-agreement/signing/gate";
import { isPrimalStrategicSigningBlocked } from "@/lib/strategic-master-agreement/primal-guard";
import { resolveStrategicSigningStatusLabel } from "@/lib/strategic-master-agreement/signing/multi-party";

export function StrategicAgreementFounderToolbar(props: {
  contractId: number;
  clientId: number;
  pkg: StrategicMasterAgreementPackage;
  lifecycle: ContractLifecyclePackage;
  contractStatus: string;
  draftPdfHref: string;
  previewHref: string;
  primalSeedKey?: string | null;
}) {
  const [linkUrl, setLinkUrl] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isPrimalBlocked = isPrimalStrategicSigningBlocked(props.primalSeedKey, props.pkg);
  const signingNotes = isPrimalBlocked ? explainPrimalStrategicSigningUnavailable(props.pkg) : [];
  const statusLabel = resolveStrategicSigningStatusLabel({
    pkg: props.pkg,
    lifecycle: props.lifecycle,
    contractStatus: props.contractStatus,
  });

  const clientSigned = Boolean(props.lifecycle.clientSignature);
  const kxdSigned = Boolean(props.lifecycle.operatorSignature);
  const executedHash = props.lifecycle.strategicExecution?.executedContentHash;

  async function post(path: string, body?: object) {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; signingUrl?: string; message?: string };
      if (!res.ok || data.ok === false) throw new Error(data.error || "Request failed.");
      if (data.signingUrl) setLinkUrl(data.signingUrl);
      setMessage(data.message ?? "Done.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="kxd-strategic-agreement__toolbar kxd-strategic-agreement__toolbar--founder kxd-os-record__actions">
      <a href={props.previewHref} className="kxd-os-btn kxd-os-btn--secondary" target="_blank" rel="noreferrer">
        Preview client view
      </a>
      <a href={props.draftPdfHref} className="kxd-os-btn kxd-os-btn--secondary" download>
        Download draft PDF
      </a>
      {executedHash ? (
        <a
          href={`/api/admin/operations/strategic-agreement/${props.contractId}/executed-pdf`}
          className="kxd-os-btn kxd-os-btn--secondary"
          download
        >
          Download signed PDF
        </a>
      ) : null}
      {isPrimalBlocked ? (
        <>
          <button
            type="button"
            className="kxd-os-btn kxd-os-btn--secondary"
            disabled={busy || props.pkg.founderCommercialTermsApproved}
            onClick={() =>
              post(
                `/api/admin/operations/strategic-agreement/${props.contractId}/approve-commercial`,
              )
            }
          >
            Approve commercial terms
          </button>
          <button
            type="button"
            className="kxd-os-btn kxd-os-btn--secondary"
            disabled={busy}
            onClick={() =>
              post(
                `/api/admin/operations/strategic-agreement/${props.contractId}/confirm-execution-prerequisites`,
              )
            }
          >
            Confirm notice & authority (founder)
          </button>
          <button
            type="button"
            className="kxd-os-btn kxd-os-btn--secondary"
            disabled={busy || !props.pkg.founderCommercialTermsApproved}
            onClick={() =>
              post(
                `/api/admin/operations/strategic-agreement/${props.contractId}/enable-execution`,
              )
            }
          >
            Enable execution workflow
          </button>
        </>
      ) : null}
      {!isPrimalBlocked && props.pkg.signingConfigured ? (
        <>
          <button
            type="button"
            className="kxd-os-btn kxd-os-btn--secondary"
            disabled={busy}
            onClick={() =>
              post(`/api/admin/operations/strategic-agreement/${props.contractId}/freeze`)
            }
          >
            Freeze version
          </button>
          <button
            type="button"
            className="kxd-os-btn kxd-os-btn--secondary"
            disabled={busy}
            onClick={() =>
              post(`/api/admin/operations/strategic-agreement/${props.contractId}/signing-link`, {
                recipientName: "Jordan Test Signer",
                recipientEmail: "jordan.signer@qa.invalid",
              })
            }
          >
            Copy signing link (QA)
          </button>
          {clientSigned && !kxdSigned ? (
            <button
              type="button"
              className="kxd-os-btn kxd-os-btn--primary"
              disabled={busy}
              onClick={() =>
                post(`/api/admin/operations/strategic-agreement/${props.contractId}/countersign`, {
                  legalName: "Matthew Lunger",
                  title: "Founder",
                  entityName: "Kreate by Design, LLC",
                  email: "matt@kreatebydesign.com",
                  typedAcknowledgment: "Matthew Lunger",
                })
              }
            >
              KXD countersign
            </button>
          ) : null}
        </>
      ) : null}
      <div className="kxd-strategic-agreement__sign-status" role="status">
        <span>Version {props.pkg.agreementVersion}</span>
        <span>Lifecycle: {statusLabel}</span>
        <span>Record: {props.contractStatus}</span>
        <span>Client: {clientSigned ? "Signed" : "Pending"}</span>
        <span>KXD: {kxdSigned ? "Signed" : "Pending"}</span>
      </div>
      {isPrimalBlocked ? (
        <div className="kxd-strategic-agreement__signing-note">
          <strong>
            Signing unavailable — Primal Strategic Agreement v{props.pkg.agreementVersion} (
            {statusLabel}).
          </strong>
          <ul>
            {signingNotes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      ) : !props.pkg.signingConfigured ? (
        <span className="kxd-strategic-agreement__signing-note">
          Electronic signature is not enabled for this record.
        </span>
      ) : null}
      {linkUrl ? (
        <p className="kxd-strategic-agreement__signing-note">
          Signing URL (copy manually): <code>{linkUrl}</code>
        </p>
      ) : null}
      {message ? <p className="kxd-os-commercial-muted">{message}</p> : null}
    </div>
  );
}