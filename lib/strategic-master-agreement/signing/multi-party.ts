import type { ContractLifecyclePackage, TypedSignatureEvidence } from "@/lib/proposal-lifecycle/types";
import type { StrategicMasterAgreementPackage } from "../types";

export const PRIMAL_STRATEGIC_CLIENT_PARTIES = [
  { key: "primal-racing-group-llc", legalName: "Primal Racing Group LLC" },
  { key: "primal-motorsports-inc", legalName: "Primal Motorsports Inc." },
] as const;

export type PrimalClientPartyKey = (typeof PRIMAL_STRATEGIC_CLIENT_PARTIES)[number]["key"];

export function isPrimalMultiEntityStrategicPackage(
  pkg: StrategicMasterAgreementPackage | null | undefined,
): boolean {
  if (pkg?.multiClientPartyExecution) return true;
  return pkg?.seedKey === "primal-motorsports-master-strategic-v5";
}

export function getClientPartySignatures(
  lifecycle: ContractLifecyclePackage,
): Record<string, TypedSignatureEvidence> {
  return lifecycle.strategicExecution?.clientPartySignatures ?? {};
}

export function allRequiredClientPartiesSigned(
  lifecycle: ContractLifecyclePackage,
  pkg: StrategicMasterAgreementPackage,
): boolean {
  if (!isPrimalMultiEntityStrategicPackage(pkg)) {
    return Boolean(lifecycle.clientSignature);
  }
  const sigs = getClientPartySignatures(lifecycle);
  return PRIMAL_STRATEGIC_CLIENT_PARTIES.every((row) => Boolean(sigs[row.key]));
}

export function missingClientPartyKeys(
  lifecycle: ContractLifecyclePackage,
  pkg: StrategicMasterAgreementPackage,
): PrimalClientPartyKey[] {
  if (!isPrimalMultiEntityStrategicPackage(pkg)) {
    return lifecycle.clientSignature ? [] : (["primal-racing-group-llc"] as PrimalClientPartyKey[]);
  }
  const sigs = getClientPartySignatures(lifecycle);
  return PRIMAL_STRATEGIC_CLIENT_PARTIES.filter((row) => !sigs[row.key]).map((row) => row.key);
}

export function resolveStrategicSigningStatusLabel(input: {
  pkg: StrategicMasterAgreementPackage;
  lifecycle: ContractLifecyclePackage;
  contractStatus: string;
}): string {
  const { pkg, lifecycle, contractStatus } = input;
  if (lifecycle.executedCertificate && lifecycle.operatorSignature) {
    return "Fully Executed";
  }
  if (lifecycle.operatorSignature && !lifecycle.executedCertificate) {
    return "Awaiting Founder Signature";
  }
  if (!pkg.founderCommercialTermsApproved) {
    return "Founder Review";
  }
  if (!lifecycle.strategicExecution?.frozenDocumentHash) {
    return "Founder Review";
  }
  if (contractStatus === "approved-for-signature" && !lifecycle.signingTokenHash) {
    return "Ready for Client Signature";
  }
  if (
    allRequiredClientPartiesSigned(lifecycle, pkg) &&
    !lifecycle.operatorSignature &&
    !lifecycle.executedCertificate
  ) {
    return "Awaiting Founder Signature";
  }
  if (contractStatus === "sent-for-signature" || contractStatus === "partially-signed") {
    const missing = missingClientPartyKeys(lifecycle, pkg);
    const requiredCount = isPrimalMultiEntityStrategicPackage(pkg) ? 2 : 1;
    if (missing.length > 0 && missing.length < requiredCount) {
      return "Partially Signed";
    }
    if (missing.length > 0) {
      return "Awaiting Client Signatures";
    }
  }
  if (lifecycle.signingTokenRevokedAt && !allRequiredClientPartiesSigned(lifecycle, pkg)) {
    return "Expired or Revoked";
  }
  return "Founder Review";
}