export const KXD_SIGNATURE_EXPERIENCE_PARAM = "signature";
export const KXD_SIGNATURE_V2_EXPERIENCE_PARAM = "signature-v2";

export function isEliteExplorationEnabled(): boolean {
  return (
    process.env.KXD_SALES_DEV_ISOLATED === "1" ||
    process.env.KXD_ELITE_EXPLORATION === "1"
  );
}

export function isSignatureExperienceRequested(raw: string | undefined): boolean {
  const v = raw?.trim().toLowerCase();
  return v === KXD_SIGNATURE_EXPERIENCE_PARAM;
}

export function isSignatureV2ExperienceRequested(raw: string | undefined): boolean {
  return raw?.trim().toLowerCase() === KXD_SIGNATURE_V2_EXPERIENCE_PARAM;
}

/** @deprecated Rejected concepts — only Signature is active for exploration. */
export type EliteConceptId = "obsidian" | "atelier" | "hybrid";

export function parseEliteConcept(_raw: string | undefined): EliteConceptId | null {
  return null;
}