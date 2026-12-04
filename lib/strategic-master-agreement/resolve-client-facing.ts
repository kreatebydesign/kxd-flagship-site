import { toClientFacingContractBody } from "@/lib/proposal-lifecycle/client-facing-contract";
import { composeStrategicMasterAgreementBody } from "./compose-body";
import { parseStrategicMasterAgreementPackage } from "./parse-package";

export function resolveStrategicMasterAgreementClientFacingBody(contract: {
  body?: string | null;
  legalProvisions?: unknown;
}): string {
  const pkg = parseStrategicMasterAgreementPackage(contract.legalProvisions);
  const raw = pkg
    ? composeStrategicMasterAgreementBody(pkg)
    : String(contract.body ?? "");
  return toClientFacingContractBody(raw);
}