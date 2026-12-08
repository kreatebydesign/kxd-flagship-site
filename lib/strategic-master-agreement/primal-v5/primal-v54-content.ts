/**
 * Primal strategic agreement v5.4 — Stripe accommodation completed; multi-entity parties (publication text).
 */

import {
  KREATE_AGREEMENT_LEGAL_ENTITY,
  KREATE_AGREEMENT_SHORT_NAME,
  PRIMAL_AGREEMENT_COLLECTIVE_NAME,
  PRIMAL_RACING_GROUP_LLC,
  PRIMAL_MOTORSPORTS_INC,
  applyPrimalV51ClientPartyNaming,
} from "./client-party-naming";
import { PRIMAL_V4_MASTER_ARTICLES, PRIMAL_V4_SCHEDULES } from "../primal-v4-content";

export const PRIMAL_V54_SOURCE_DOCUMENT_PATH =
  "docs/legal-sources/primal-strategic-agreement-v5.4.md";

import { PRIMAL_TECHNOLOGY_INVENTORY_PDF_MARKER } from "./primal-v52-content";

export { PRIMAL_TECHNOLOGY_INVENTORY_PDF_MARKER };

const ARTICLE_1_V54 = `This Agreement is between ${KREATE_AGREEMENT_LEGAL_ENTITY} (${KREATE_AGREEMENT_SHORT_NAME}), as service and technology provider, and ${PRIMAL_RACING_GROUP_LLC} and ${PRIMAL_MOTORSPORTS_INC} (together, the Client Parties, and collectively referred to as ${PRIMAL_AGREEMENT_COLLECTIVE_NAME} for readability in this Agreement). Each Client Party must execute this Agreement for it to bind that entity. Naming an entity in this Agreement does not bind that entity unless it executes. The proposed service commencement date is November 25, 2026; execution occurs on the actual dates of signature. Each signatory represents that they have authority to bind the entity they sign for. No individual assumes a personal guarantee. Registered entity status, jurisdiction and signing authority remain subject to verification and counsel review before execution.`;

const ARTICLE_2_JOINT_SEVERAL =
  " The Client Parties are jointly and severally obligated for the combined annual commitment of USD $24,000 under this Agreement (not per entity), subject to both Client Parties executing this Agreement and counsel review of the joint and several obligation.";

const ARTICLE_2_FIRST_INSTALLMENT_PAID =
  "the first installment is recorded as paid (Stripe invoice PRIMAL-0024)";

const SCHEDULE_B_SECOND_PERIOD_V54 =
  "For months seven through twelve, up to eighty (80) additional dedicated development hours may be provided under a separate mutual written allocation. This is not an automatic second one-hundred-twenty (120) hour period.";

const SCHEDULE_B_CLIENT_TAIL = [
  "Time records distinguish dedicated engineering, routine services, defect correction, and platform product investment. Additional development beyond agreed scope, capacity, or existing commitments requires a written change order stating deliverables, fees, deposits, milestones, licensing and recurring costs. Kreate by Design is not obligated to commence additional development before written approval and agreed payment requirements are satisfied.",
  "Technology capability summary:",
  PRIMAL_TECHNOLOGY_INVENTORY_PDF_MARKER,
].join("\n\n");

const SCHEDULE_D_V54_EXTRA =
  "After the initial term, hosted access, support, infrastructure and version upgrades require mutual written renewal or a separate license. Optional subscription, enterprise, multi-location, white-label, source access, exclusivity or intellectual property acquisition terms require a separately executed instrument. Vested rights from prior paid engagements remain in effect.";

const SCHEDULE_F_V54_BODY = [
  "Annual commitment: $24,000 combined for the Client Parties, payable as Section 2 provides.",
  "Google Ads management for existing authorized campaigns is included without additional management fee during the initial term. Client funds advertising spend directly with the platforms. Material campaign expansion, new locations and additional platforms require separately approved scope.",
  "Existing authorized daily advertising budget is approximately sixty dollars ($60), paid by Primal Motorsports. Management after the initial term requires mutual written agreement.",
  "As part of the initial annual strategic partnership, Kreate by Design has agreed to absorb the previously invoiced Black Friday landing page development, Google Ads campaign setup and Stripe payment integration services, representing a combined value of $6,250, at no additional charge to Primal Motorsports.",
  "These separate charges have been canceled and incorporated into the initial annual strategic partnership commitment of $24,000. This one-time accommodation does not reduce the annual commitment or establish a precedent for future services, development or integrations.",
  "Third-party charges not expressly included require approval. No additional software or expansion fees become payable without written agreement.",
].join(" ");

const SCHEDULE_G_V54_PREFIX =
  "The Client Parties are named as proposed contracting entities for this strategic partnership. Naming both entities does not grant unrestricted software deployment rights across affiliates, subsidiaries, franchisees or future locations. Existing authorized Atlanta operations remain covered under this Agreement; expanded deployments require separate commercial agreements.";

function polishClientPublicationText(text: string): string {
  let out = String(text ?? "");
  out = out.replace(
    /satisfied by the \$12,000 payment verified against Stripe invoice PRIMAL-0024/,
    ARTICLE_2_FIRST_INSTALLMENT_PAID,
  );
  out = out.replace(
    /with the first installment treated as satisfied upon execution/,
    ARTICLE_2_FIRST_INSTALLMENT_PAID,
  );
  return out
    .replace(/\s*\[Counsel to [^\]]+\]/gi, "")
    .replace(/\s*\[rate and enforceability to be confirmed by counsel\]/gi, "")
    .replace(/  +/g, " ")
    .trim();
}

function patchArticleBody(number: number, body: string): string {
  let out = polishClientPublicationText(applyPrimalV51ClientPartyNaming(body));
  if (number === 1) return ARTICLE_1_V54;
  if (number === 2 && !out.includes("jointly and severally")) {
    out = out.replace(
      "Renewal requires mutual written agreement.",
      `Renewal requires mutual written agreement.${ARTICLE_2_JOINT_SEVERAL}`,
    );
  }
  if (number === 2) {
    out = out.replace(
      /the first upon execution, (?:satisfied by the \$12,000 payment verified against Stripe invoice PRIMAL-0024|the first installment is recorded as paid \(Stripe invoice PRIMAL-0024\)), and the second/,
      "with the first installment recorded as paid (Stripe invoice PRIMAL-0024), and the second",
    );
  }
  return out;
}

function patchScheduleBody(id: string, baseBody: string): string {
  let body = applyPrimalV51ClientPartyNaming(baseBody);
  if (id === "B") {
    body = body
      .replace(
        "The second six-month allocation is [confirm before execution]",
        SCHEDULE_B_SECOND_PERIOD_V54,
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
    body = `${body}\n\n${SCHEDULE_D_V54_EXTRA}`;
  } else if (id === "F") {
    body = SCHEDULE_F_V54_BODY;
  } else if (id === "G") {
    body = `${SCHEDULE_G_V54_PREFIX} ${body}`;
  }
  return polishClientPublicationText(body);
}

export const PRIMAL_V54_MASTER_ARTICLES = PRIMAL_V4_MASTER_ARTICLES.map((row) => ({
  ...row,
  body: patchArticleBody(row.number, row.body),
}));

export const PRIMAL_V54_SCHEDULES = PRIMAL_V4_SCHEDULES.map((row) => ({
  ...row,
  body: patchScheduleBody(row.id, row.body),
}));

export const PRIMAL_V54_PRE_EXECUTION_FOUNDER =
  "Founder review (not client publication): verify Kreate by Design, LLC registration and jurisdiction; confirm Primal Racing Group LLC (Florida) and Primal Motorsports Inc. (Georgia) registration; confirm signing authority for each Client Party; joint and several counsel review; second-period hours; internal accounting reconciliation for voided JMENWKFQ-0021 and PRIMAL-0022 (authorized Dec 8, 2026); governing law and notices.";

export const PRIMAL_V54_EXECUTION_BLOCK = "";

export const PRIMAL_V54_LEGAL_REVIEW_BLOCKERS = [
  "Verify Kreate by Design, LLC legal entity and jurisdiction (registration confirmation).",
  "Verify Primal Racing Group LLC (Florida) registration and signing authority (JB Layman).",
  "Verify Primal Motorsports Inc. (Georgia) registration and authorized signatory.",
  "Joint and several obligation — both Client Parties must execute; counsel review required.",
  "Combined $24,000 annual commitment (not per entity) — payment allocation between entities.",
  "Governing law and exclusive venue.",
  "Second-period development allocation (up to 80 hours — founder approval pending).",
  "Expanded deployment / affiliate rights — separate agreements for new locations.",
  "Counsel review: liability, indemnity, privacy, DPA timing.",
] as const;

/** Client-facing Schedule F accommodation (publication / PDF). */
export const PRIMAL_V54_ACCOMMODATION_SUMMARY =
  "USD $6,250 in prior Black Friday landing, Google Ads setup and Stripe integration services absorbed at no additional charge; separate charges canceled and incorporated into the $24,000 annual commitment (Schedule F).";