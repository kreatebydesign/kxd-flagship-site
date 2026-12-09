/**
 * Client-facing party naming for Primal strategic agreement publication drafts.
 */

/** Verified in studio records for contracting; confirm jurisdiction before execution. */
export const KREATE_AGREEMENT_LEGAL_ENTITY = "Kreate by Design, LLC";
export const KREATE_AGREEMENT_LEGAL_NAME = "Kreate by Design";
export const KREATE_AGREEMENT_SHORT_NAME = "Kreate by Design";
export const KREATE_PROPRIETARY_TECHNOLOGY_TERM =
  "Kreate by Design proprietary technology";

export const PRIMAL_AGREEMENT_COLLECTIVE_NAME = "Primal Motorsports";
export const PRIMAL_RACING_GROUP_LLC =
  "Primal Racing Group LLC, a Florida limited liability company";
export const PRIMAL_MOTORSPORTS_INC =
  "Primal Motorsports Inc., a Georgia corporation";

/** @deprecated Use collective + entity constants above */
export const PRIMAL_AGREEMENT_DISPLAY_NAME = PRIMAL_AGREEMENT_COLLECTIVE_NAME;
export const PRIMAL_AGREEMENT_LEGAL_NAME =
  "Primal Motorsports Inc. d/b/a Primal Motorsports";

/** Replace generic KXD party references in exported v5 agreement text. */
export function applyPrimalV51ClientPartyNaming(text: string): string {
  let out = String(text ?? "");
  out = out.replace(
    /\[KXD full legal entity and jurisdiction\] \(KXD\)/g,
    `${KREATE_AGREEMENT_LEGAL_ENTITY} (${KREATE_AGREEMENT_SHORT_NAME})`,
  );
  out = out.replace(/\bKXD Technology\b/g, KREATE_PROPRIETARY_TECHNOLOGY_TERM);
  out = out.replace(/\bKXD's\b/g, `${KREATE_AGREEMENT_SHORT_NAME}'s`);
  out = out.replace(/\bKXD\b/g, KREATE_AGREEMENT_SHORT_NAME);
  return out;
}