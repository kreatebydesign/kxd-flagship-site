import type { ContractLifecyclePackage } from "@/lib/proposal-lifecycle/types";
import type { StrategicMasterAgreementPackage } from "./types";

export type StrategicWorkspaceBanner = {
  mark: string;
  copy: string;
};

/** Client signing / preview status line (not founder-internal draft banners). */
export function resolveStrategicClientReviewStatusLabel(input: {
  pkg: StrategicMasterAgreementPackage;
  contractStatus?: string;
}): string {
  const { pkg } = input;
  const status = String(input.contractStatus ?? "internal-review");

  if (pkg.executionWorkflowEnabled && pkg.signingConfigured) {
    if (
      status === "approved-for-signature" ||
      status === "sent-for-signature" ||
      status === "partially-signed"
    ) {
      return `Version ${pkg.agreementVersion} — approved for client signature`;
    }
    return `Version ${pkg.agreementVersion} — execution workflow enabled`;
  }

  if (pkg.founderCommercialTermsApproved) {
    return `Version ${pkg.agreementVersion} — publication preview (execution workflow not yet enabled)`;
  }

  return `Version ${pkg.agreementVersion} — internal review preview (not for client signature)`;
}

export function resolveStrategicWorkspaceBanner(input: {
  pkg: StrategicMasterAgreementPackage;
  contractStatus?: string;
  lifecycle?: ContractLifecyclePackage;
}): StrategicWorkspaceBanner {
  const { pkg, lifecycle } = input;
  const status = String(input.contractStatus ?? "internal-review");

  if (lifecycle?.executedCertificate && lifecycle?.operatorSignature) {
    return {
      mark: "Executed record",
      copy: `Primal Strategic Agreement v${pkg.agreementVersion} is fully executed. This workspace is read-only.`,
    };
  }

  if (pkg.executionWorkflowEnabled) {
    if (status === "internal-review" || status === "draft") {
      return {
        mark: "Execution enabled",
        copy: `Primal Strategic Agreement v${pkg.agreementVersion}. Execution workflow is enabled. Freeze the client-facing text and issue signing when prerequisites are complete. Draft status will clear on freeze.`,
      };
    }
    return {
      mark: "Client signing",
      copy: `Primal Strategic Agreement v${pkg.agreementVersion}. Execution workflow enabled. Use freeze and signing controls when ready. Do not send client communications without explicit release approval.`,
    };
  }

  if (pkg.founderCommercialTermsApproved) {
    return {
      mark: "Founder review",
      copy: `Internal commercial workspace — v${pkg.agreementVersion}. Commercial terms are founder-approved. Execution workflow remains disabled until you enable it explicitly. Not for client delivery until released.`,
    };
  }

  return {
    mark: "Founder review",
    copy: `Internal commercial workspace — ${pkg.reviewStatusLabel}. Not for client delivery or signature until commercial terms are approved and execution is enabled.`,
  };
}