"use client";

import { useMemo, useState } from "react";
import type { ContractLifecyclePackage } from "@/lib/proposal-lifecycle/types";
import type { StrategicMasterAgreementPackage } from "@/lib/strategic-master-agreement/types";
import { explainPrimalStrategicSigningUnavailable } from "@/lib/strategic-master-agreement/signing/gate";
import { isPrimalStrategicSigningBlocked } from "@/lib/strategic-master-agreement/primal-guard";
import {
  PRIMAL_STRATEGIC_CLIENT_PARTIES,
  allRequiredClientPartiesSigned,
  getClientPartySignatures,
  isPrimalMultiEntityStrategicPackage,
  resolveStrategicSigningStatusLabel,
} from "@/lib/strategic-master-agreement/signing/multi-party";

const DEFAULT_CLIENT_RECIPIENT_EMAIL = "jb.layman@primalmotorsports.com";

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
  const intendedName = props.lifecycle.strategicExecution?.intendedSignerName?.trim() ?? "";
  const intendedEmail = props.lifecycle.strategicExecution?.intendedSignerEmail?.trim() ?? "";

  const [recipientName, setRecipientName] = useState(intendedName);
  const [recipientEmail, setRecipientEmail] = useState(
    intendedEmail || DEFAULT_CLIENT_RECIPIENT_EMAIL,
  );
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

  const multiEntity = isPrimalMultiEntityStrategicPackage(props.pkg);
  const partySigs = getClientPartySignatures(props.lifecycle);
  const allClientPartiesSigned = allRequiredClientPartiesSigned(props.lifecycle, props.pkg);
  const legacyClientSigned = Boolean(props.lifecycle.clientSignature);
  const clientComplete = multiEntity ? allClientPartiesSigned : legacyClientSigned;
  const kxdSigned = Boolean(props.lifecycle.operatorSignature);
  const executedHash = props.lifecycle.strategicExecution?.executedContentHash;

  const tokenReconciliation = useMemo(() => {
    const hash = props.lifecycle.signingTokenHash;
    if (!hash) return null;
    return {
      prefix: props.lifecycle.signingTokenPrefix ?? "(unknown)",
      intendedName: intendedName || "—",
      intendedEmail: intendedEmail || "—",
      expiresAt: props.lifecycle.signingTokenExpiresAt ?? null,
      revokedAt: props.lifecycle.signingTokenRevokedAt ?? null,
    };
  }, [props.lifecycle, intendedEmail, intendedName]);

  const hasActiveToken = Boolean(tokenReconciliation && !tokenReconciliation.revokedAt);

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

  async function issueClientSigningLink(confirmReissue: boolean) {
    await post(`/api/admin/operations/strategic-agreement/${props.contractId}/signing-link`, {
      recipientName,
      recipientEmail,
      confirmReissue,
    });
  }

  function onIssueClientLink() {
    const name = recipientName.trim();
    const email = recipientEmail.trim();
    if (!name || !email) {
      setMessage("Enter the recipient legal name and email before issuing a signing link.");
      return;
    }
    if (hasActiveToken) {
      const ok = window.confirm(
        "This will replace the active signing link. The previous URL will stop working immediately. Continue?",
      );
      if (!ok) return;
      void issueClientSigningLink(true);
      return;
    }
    void issueClientSigningLink(false);
  }

  const showQaLink =
    process.env.NODE_ENV === "development" ||
    (process.env.NODE_ENV !== "production" &&
      process.env.NEXT_PUBLIC_STRATEGIC_SIGNING_QA_UI === "1");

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
          <div className="kxd-strategic-agreement__signing-issuance">
            <label className="kxd-os-field">
              <span className="kxd-os-field__label">Recipient legal name</span>
              <input
                className="kxd-os-input"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                autoComplete="name"
                disabled={busy}
              />
            </label>
            <label className="kxd-os-field">
              <span className="kxd-os-field__label">Recipient email</span>
              <input
                className="kxd-os-input"
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                autoComplete="email"
                disabled={busy}
              />
            </label>
            <button
              type="button"
              className="kxd-os-btn kxd-os-btn--primary"
              disabled={busy}
              onClick={onIssueClientLink}
            >
              Issue client signing link
            </button>
          </div>
          {showQaLink ? (
            <button
              type="button"
              className="kxd-os-btn kxd-os-btn--secondary"
              disabled={busy}
              onClick={() =>
                post(`/api/admin/operations/strategic-agreement/${props.contractId}/signing-link`, {
                  recipientName: "Jordan Test Signer",
                  recipientEmail: "jordan.signer@qa.invalid",
                  confirmReissue: true,
                })
              }
            >
              Copy signing link (QA)
            </button>
          ) : null}
          {clientComplete && !kxdSigned ? (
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
        {multiEntity ? (
          PRIMAL_STRATEGIC_CLIENT_PARTIES.map((row) => (
            <span key={row.key}>
              {row.legalName}: {partySigs[row.key] ? "Signed" : "Pending"}
            </span>
          ))
        ) : (
          <span>Client: {clientComplete ? "Signed" : "Pending"}</span>
        )}
        <span>KXD: {kxdSigned ? "Signed" : "Pending"}</span>
      </div>
      {tokenReconciliation ? (
        <div className="kxd-strategic-agreement__signing-note">
          <strong>Active signing link (reconciliation)</strong>
          <ul>
            <li>Token prefix: {tokenReconciliation.prefix}</li>
            <li>
              Intended recipient: {tokenReconciliation.intendedName} ({tokenReconciliation.intendedEmail})
            </li>
            {tokenReconciliation.expiresAt ? (
              <li>Expires: {new Date(tokenReconciliation.expiresAt).toLocaleString()}</li>
            ) : null}
            {tokenReconciliation.revokedAt ? (
              <li>Revoked: {new Date(tokenReconciliation.revokedAt).toLocaleString()}</li>
            ) : (
              <li>Status: Active</li>
            )}
          </ul>
          {hasActiveToken ? (
            <p>
              Re-issuing a link invalidates the previous URL. Confirm in the issue flow before replacing.
            </p>
          ) : null}
        </div>
      ) : null}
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