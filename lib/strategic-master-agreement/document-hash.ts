import { sha256Hex } from "@/lib/proposal-lifecycle/hash";
import { resolveStrategicMasterAgreementClientFacingBody } from "./resolve-client-facing";
import type { StrategicMasterAgreementPackage } from "./types";

/** Immutable review/signing hash over version + client-facing agreement text. */
export function computeStrategicAgreementDocumentHash(input: {
  agreementVersion: string;
  clientFacingBody: string;
}): string {
  const normalized = input.clientFacingBody.replace(/\r\n/g, "\n").trim();
  return sha256Hex(
    ["strategic-master-agreement", input.agreementVersion, sha256Hex(normalized)].join("|"),
  );
}

export function resolveStrategicAgreementDocumentHashForContract(contract: {
  body?: string | null;
  legalProvisions?: unknown;
}): string | null {
  const pkg = contract.legalProvisions as {
    strategicMasterAgreement?: StrategicMasterAgreementPackage;
  } | null;
  const version = pkg?.strategicMasterAgreement?.agreementVersion;
  if (!version) return null;
  const clientFacing = resolveStrategicMasterAgreementClientFacingBody(contract);
  if (!clientFacing.trim()) return null;
  return computeStrategicAgreementDocumentHash({
    agreementVersion: version,
    clientFacingBody: clientFacing,
  });
}