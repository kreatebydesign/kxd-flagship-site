import type {
  StrategicMasterAgreementLegalProvisions,
  StrategicMasterAgreementPackage,
} from "./types";

export function parseStrategicMasterAgreementPackage(
  raw: unknown,
): StrategicMasterAgreementPackage | null {
  if (!raw || typeof raw !== "object") return null;
  const root = raw as StrategicMasterAgreementLegalProvisions;
  const pkg = root.strategicMasterAgreement;
  if (!pkg || typeof pkg !== "object") return null;
  if (pkg.schemaVersion !== 1) return null;
  if (!pkg.title || !pkg.clientSlug || !Array.isArray(pkg.schedules)) return null;
  return pkg;
}

export function isStrategicMasterAgreementSource(
  agreementSource: string | null | undefined,
): boolean {
  return String(agreementSource ?? "") === "strategic-master-agreement";
}