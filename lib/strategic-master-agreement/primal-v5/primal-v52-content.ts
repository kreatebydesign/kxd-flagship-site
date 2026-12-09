/**
 * Primal strategic agreement v5.2 — client publication text (premium review draft).
 * V5.1 reconciliation content is archived; founder-only detail lives outside this module.
 */

import {
  KREATE_AGREEMENT_SHORT_NAME,
  PRIMAL_AGREEMENT_DISPLAY_NAME,
  PRIMAL_AGREEMENT_LEGAL_NAME,
  applyPrimalV51ClientPartyNaming,
} from "./client-party-naming";
import { PRIMAL_V4_MASTER_ARTICLES, PRIMAL_V4_SCHEDULES } from "../primal-v4-content";

export const PRIMAL_V52_SOURCE_DOCUMENT_PATH =
  "docs/legal-sources/primal-strategic-agreement-v5.2.md";

/** Inserted in Schedule B; PDF renders the capability table at this marker. */
export const PRIMAL_TECHNOLOGY_INVENTORY_PDF_MARKER = "[[TECHNOLOGY_CAPABILITY_TABLE]]";

const SCHEDULE_B_SECOND_PERIOD_V52 =
  "For months seven through twelve, up to eighty (80) additional dedicated development hours may be provided under a separate mutual written allocation. This is not an automatic second one-hundred-twenty (120) hour period.";

const SCHEDULE_B_CLIENT_TAIL = [
  "Time records distinguish dedicated engineering, routine services, defect correction, and platform product investment. Additional development beyond agreed scope, capacity, or existing commitments requires a written change order stating deliverables, fees, deposits, milestones, licensing and recurring costs. Kreate by Design is not obligated to commence additional development before written approval and agreed payment requirements are satisfied.",
  "Technology capability summary:",
  PRIMAL_TECHNOLOGY_INVENTORY_PDF_MARKER,
].join("\n\n");

const SCHEDULE_D_V52_EXTRA =
  "After the initial term, hosted access, support, infrastructure and version upgrades require mutual written renewal or a separate license. Optional subscription, enterprise, multi-location, white-label, source access, exclusivity or intellectual property acquisition terms require a separately executed instrument. Vested rights from prior paid engagements remain in effect.";

const SCHEDULE_F_GOOGLE_ADS =
  "Google Ads management for existing authorized campaigns is included without additional management fee during the initial term. Client funds advertising spend directly with the platforms. Material campaign expansion, new locations and additional platforms require separately approved scope.";

const SCHEDULE_F_V52_ACCOMMODATION =
  "Upon mutual execution, Kreate by Design agrees to apply a one-time relationship accommodation of up to six thousand two hundred fifty dollars ($6,250) toward designated prior open invoices (Black Friday landing and advertising setup, and payment integration work), subject to verification of invoice status and agreed accounting treatment at execution. This accommodation is not precedent for future work.";

const SCHEDULE_F_V52_BODY = [
  "Annual commitment: $24,000, payable as Section 2 provides.",
  SCHEDULE_F_GOOGLE_ADS,
  "Existing authorized daily advertising budget is approximately sixty dollars ($60), paid by Primal Motorsports. Management after the initial term requires mutual written agreement.",
  SCHEDULE_F_V52_ACCOMMODATION,
  "Third-party charges not expressly included require approval. No additional software or expansion fees become payable without written agreement.",
].join(" ");

function polishClientPublicationText(text: string): string {
  return text
    .replace(
      /satisfied by the \$12,000 payment verified against Stripe invoice PRIMAL-0024/,
      "with the first installment treated as satisfied upon execution",
    )
    .replace(/\s*\[Counsel to [^\]]+\]/gi, "")
    .replace(/\s*\[rate and enforceability to be confirmed by counsel\]/gi, "")
    .replace(/  +/g, " ")
    .trim();
}

function patchArticle1ForReview(body: string): string {
  return body.replace(
    /\[KXD full legal entity and jurisdiction\] \(KXD\)/,
    `[${KREATE_AGREEMENT_SHORT_NAME} full legal entity and jurisdiction] (${KREATE_AGREEMENT_SHORT_NAME})`,
  ).replace(
    /\[Primal full legal entity and jurisdiction\] \(Client\)/,
    `${PRIMAL_AGREEMENT_LEGAL_NAME} (${PRIMAL_AGREEMENT_DISPLAY_NAME})`,
  );
}

function patchScheduleBody(id: string, baseBody: string): string {
  let body = applyPrimalV51ClientPartyNaming(baseBody);
  if (id === "B") {
    body = body
      .replace(
        "The second six-month allocation is [confirm before execution]",
        SCHEDULE_B_SECOND_PERIOD_V52,
      )
      .replace(
        "Confirm historical hours and whether Driver Portal commitments are separate from the 120-hour allocation before signing. ",
        "",
      )
      .replace(
        "Unused hours, carryover, historical utilization and the treatment of client-caused delays shall be expressly reconciled before execution [confirm]. ",
        "",
      );
    body = `${body}\n\n${SCHEDULE_B_CLIENT_TAIL}`;
  } else if (id === "D") {
    body = `${body}\n\n${SCHEDULE_D_V52_EXTRA}`;
  } else if (id === "F") {
    body = SCHEDULE_F_V52_BODY;
  }
  return polishClientPublicationText(body);
}

export const PRIMAL_V52_MASTER_ARTICLES = PRIMAL_V4_MASTER_ARTICLES.map((row) => ({
  ...row,
  body: polishClientPublicationText(
    patchArticle1ForReview(applyPrimalV51ClientPartyNaming(row.body)),
  ),
}));

export const PRIMAL_V52_SCHEDULES = PRIMAL_V4_SCHEDULES.map((row) => ({
  ...row,
  body: patchScheduleBody(row.id, row.body),
}));

/** Founder workspace only — omitted from client publication PDF and signing hash. */
export const PRIMAL_V52_PRE_EXECUTION_FOUNDER =
  "Founder review checklist (not part of client publication): confirm registered legal entities and jurisdiction, governing law, notice addresses, second-period hour allocation approval, engineering utilization ledger, accommodation accounting, prior agreements, and counsel review of liability, privacy and payments.";

/** Empty for v5.2 client surfaces; execution is a dedicated PDF page only. */
export const PRIMAL_V52_EXECUTION_BLOCK = "";

export const PRIMAL_V52_LEGAL_REVIEW_BLOCKERS = [
  "Registered legal entity names and jurisdictions (Kreate by Design and Primal Motorsports).",
  "Governing law and exclusive venue.",
  "Second-period development allocation (up to 80 hours — founder approval pending).",
  "Engineering utilization and Driver Portal baseline classification.",
  "One-time accommodation accounting at execution.",
  "Approved technology capability acceptance criteria.",
  "Prior agreements — supersession or amendment if applicable.",
  "Counsel review: liability, indemnity, privacy, DPA timing.",
  "Notice addresses and authorized signatories.",
] as const;