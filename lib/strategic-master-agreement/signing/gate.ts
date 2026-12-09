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
  const releaseBlockers = input.pkg.executionReleaseBlockers ?? [];
  if (releaseBlockers.length > 0) {
    reasons.push(
      `${releaseBlockers.length} execution prerequisite(s) remain open before client signing.`,
    );
  }
  if (input.pkg.founderCommercialTermsApproved === false) {
    reasons.push("Founder commercial terms approval is required before client signing.");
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
    `Primal Strategic Agreement v${pkg.agreementVersion} — founder execution workflow.`,
    "Enable execution in the workspace after commercial terms approval and document lock.",
  ];
  if (!pkg.executionWorkflowEnabled) {
    notes.push("executionWorkflowEnabled is false until founder authorizes.");
  }
  if (!pkg.signingConfigured) {
    notes.push("signingConfigured is false until execution is enabled.");
  }
  if ((pkg.executionReleaseBlockers?.length ?? 0) > 0) {
    notes.push(`${pkg.executionReleaseBlockers!.length} execution prerequisite(s) open.`);
  }
  if (!pkg.founderCommercialTermsApproved) {
    notes.push("Founder commercial terms not yet approved.");
  }
  return notes;
}

/** @deprecated Use explainPrimalStrategicSigningUnavailable */
export const explainPrimalV4SigningUnavailable = explainPrimalStrategicSigningUnavailable;