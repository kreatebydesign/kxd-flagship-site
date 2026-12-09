"use client";

import { useState, type FormEvent } from "react";
import { StrategicAgreementClientReader } from "./StrategicAgreementClientReader";
import { ELECTRONIC_SIGNATURE_CONSENT_TEXT } from "@/lib/proposal-lifecycle/signatures";

export function StrategicAgreementSigningClient(props: {
  publicToken: string;
  title: string;
  clientDisplayName: string;
  agreementVersion: string;
  reviewStatusLabel: string;
  body: string;
  alreadySigned: boolean;
  pdfHref?: string;
  multiEntity?: boolean;
  clientParties?: Array<{ key: string; legalName: string; signed: boolean }>;
}) {
  const pendingParty =
    props.clientParties?.find((row) => !row.signed) ?? props.clientParties?.[0] ?? null;
  const [clientPartyKey, setClientPartyKey] = useState(pendingParty?.key ?? "");
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [typed, setTyped] = useState("");
  const [authority, setAuthority] = useState(false);
  const [consent, setConsent] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const allPartiesSigned =
    !props.multiEntity || (props.clientParties?.every((row) => row.signed) ?? props.alreadySigned);
  const [done, setDone] = useState(allPartiesSigned);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/agreement/sign/${encodeURIComponent(props.publicToken)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          title,
          organization,
          email,
          typedAcknowledgment: typed,
          authorityConfirmed: authority,
          reviewedConfirmed: reviewed,
          electronicRecordsConsent: consent,
          clientPartyKey: props.multiEntity ? clientPartyKey : undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        awaitingAdditionalClientParties?: boolean;
      };
      if (!res.ok || !data.ok) throw new Error(data.error || "Unable to sign.");
      if (data.awaitingAdditionalClientParties) {
        setDone(false);
        setName("");
        setTitle("");
        setOrganization("");
        setTyped("");
        setAuthority(false);
        setReviewed(false);
        setConsent(false);
        const next = props.clientParties?.find((row) => row.key !== clientPartyKey && !row.signed);
        if (next) setClientPartyKey(next.key);
      } else {
        setDone(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signing failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <StrategicAgreementClientReader
      title={props.title}
      clientDisplayName={props.clientDisplayName}
      agreementVersion={props.agreementVersion}
      reviewStatusLabel={props.reviewStatusLabel}
      body={props.body}
    >
      <div className="kxd-strat-client__sign-panel">
        {props.pdfHref ? (
          <p style={{ marginBottom: "1rem" }}>
            <a href={props.pdfHref} className="kxd-strat-client__btn" download>
              Download agreement PDF
            </a>
          </p>
        ) : null}
        {done ? (
          <p className="kxd-strat-client__meta">
            Required Client Party signatures are recorded. Kreate by Design will complete
            countersignature after review. You may close this window.
          </p>
        ) : (
          <form onSubmit={onSubmit}>
            <div className="kxd-strat-client__sign-block">
              <h3>
                {props.multiEntity && pendingParty
                  ? pendingParty.legalName
                  : props.clientDisplayName}
              </h3>
              {props.multiEntity && props.clientParties ? (
                <div className="kxd-strat-client__field">
                  <label htmlFor="sa-party">Client Party</label>
                  <select
                    id="sa-party"
                    value={clientPartyKey}
                    onChange={(e) => {
                      setClientPartyKey(e.target.value);
                      const row = props.clientParties?.find((p) => p.key === e.target.value);
                      if (row) setOrganization(row.legalName);
                    }}
                    required
                  >
                    {props.clientParties.map((row) => (
                      <option key={row.key} value={row.key} disabled={row.signed}>
                        {row.legalName}
                        {row.signed ? " (signed)" : ""}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
              <div className="kxd-strat-client__field">
                <label htmlFor="sa-name">Legal name</label>
                <input id="sa-name" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="kxd-strat-client__field">
                <label htmlFor="sa-title">Title</label>
                <input id="sa-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="kxd-strat-client__field">
                <label htmlFor="sa-org">Legal entity</label>
                <input
                  id="sa-org"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  required
                />
              </div>
              <div className="kxd-strat-client__field">
                <label htmlFor="sa-email">Email</label>
                <input
                  id="sa-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="kxd-strat-client__field">
                <label htmlFor="sa-typed">Type your full legal name to sign</label>
                <input id="sa-typed" value={typed} onChange={(e) => setTyped(e.target.value)} required />
              </div>
              <label className="kxd-strat-client__meta">
                <input type="checkbox" checked={reviewed} onChange={(e) => setReviewed(e.target.checked)} /> I
                have reviewed this agreement.
              </label>
              <label className="kxd-strat-client__meta">
                <input type="checkbox" checked={authority} onChange={(e) => setAuthority(e.target.checked)} /> I
                am authorized to sign for the legal entity.
              </label>
              <label className="kxd-strat-client__meta">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />{" "}
                {ELECTRONIC_SIGNATURE_CONSENT_TEXT}
              </label>
              {error ? (
                <p role="alert" style={{ color: "#e8b4b4", marginTop: "0.75rem" }}>
                  {error}
                </p>
              ) : null}
              <button type="submit" className="kxd-strat-client__btn" disabled={busy} style={{ marginTop: "1rem" }}>
                Sign agreement
              </button>
            </div>
          </form>
        )}
      </div>
    </StrategicAgreementClientReader>
  );
}