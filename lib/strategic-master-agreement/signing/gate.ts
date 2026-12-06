import type { ContractLifecyclePackage } from "@/lib/proposal-lifecycle/types";
import type { StrategicMasterAgreementPackage } from "../types";

export type StrategicSigningGate = {
  allowed: boolean;
  reasons: string[];
};

export function evaluateStrategicSigningGate(input: {
  pkg: StrategicMasterAgreementPackage;
  lifecycle: ContractLifecyclePackage;
  contractStatus: string;
  currentDocumentHash: string;
}): StrategicSigningGate {
  const reasons: string[] = [];

  if (!input.pkg.signingConfigured) {
    reasons.push(
      "Electronic signing is not enabled for this agreement version (internal review / draft).",
    );
  }
  const blockers = input.pkg.legalReviewBlockers ?? [];
  if (blockers.length > 0) {
    reasons.push(
      `${blockers.length} legal-review item(s) remain open. Resolve brackets and blockers before issuing a signing link.`,
    );
  }
  const status = String(input.contractStatus);
  if (status === "internal-review" || status === "draft") {
    reasons.push("Agreement status is not approved — freeze an approved version first.");
  }
  const frozen = input.lifecycle.strategicExecution;
  if (!frozen?.frozenDocumentHash) {
    reasons.push("No frozen agreement version. Freeze the current client-facing text before signing.");
  } else if (frozen.frozenDocumentHash !== input.currentDocumentHash) {
    reasons.push(
      "Agreement text has changed since the frozen version. Freeze again or issue a new version.",
    );
  }
  if (input.lifecycle.executedCertificate || (input.lifecycle.clientSignature && input.lifecycle.operatorSignature)) {
    reasons.push("This agreement version is already fully executed.");
  }
  if (input.lifecycle.signingTokenRevokedAt && !input.lifecycle.clientSignature) {
    reasons.push("The active signing link was revoked. Issue a new link after re-freezing if appropriate.");
  }

  return { allowed: reasons.length === 0, reasons };
}

export function explainPrimalStrategicSigningUnavailable(
  pkg: StrategicMasterAgreementPackage,
): string[] {
  const notes = [
    `Primal Strategic Agreement v${pkg.agreementVersion} remains in reconciliation and counsel review.`,
    "Portal review and signing flags are intentionally disabled until Matt authorizes execution.",
  ];
  if (!pkg.signingConfigured) {
    notes.push("signingConfigured is false on the seeded package.");
  }
  if ((pkg.legalReviewBlockers?.length ?? 0) > 0) {
    notes.push(`${pkg.legalReviewBlockers!.length} legal-review blockers are preserved in the draft.`);
  }
  return notes;
}

/** @deprecated Use explainPrimalStrategicSigningUnavailable */
export const explainPrimalV4SigningUnavailable = explainPrimalStrategicSigningUnavailable;