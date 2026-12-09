import { toClientFacingContractBody } from "@/lib/proposal-lifecycle/client-facing-contract";
import {
  composeStrategicMasterAgreementBody,
  composeStrategicMasterAgreementPublicationBody,
} from "./compose-body";
import { parseStrategicMasterAgreementPackage } from "./parse-package";
import { PRIMAL_STRATEGIC_AGREEMENT_V5_SEED_KEY } from "./primal-v5/primal-v5-draft";

export function resolveStrategicMasterAgreementClientFacingBody(contract: {
  body?: string | null;
  legalProvisions?: unknown;
}): string {
  const pkg = parseStrategicMasterAgreementPackage(contract.legalProvisions);
  const raw = pkg
    ? pkg.seedKey === PRIMAL_STRATEGIC_AGREEMENT_V5_SEED_KEY &&
      Number.parseFloat(pkg.agreementVersion) >= 5.2
      ? composeStrategicMasterAgreementPublicationBody(pkg)
      : composeStrategicMasterAgreementBody(pkg)
    : String(contract.body ?? "");
  return toClientFacingContractBody(raw);
}