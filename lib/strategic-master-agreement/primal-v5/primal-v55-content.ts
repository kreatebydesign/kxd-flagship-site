/**
 * Primal strategic agreement v5.5 — multi-entity terminology, commercial finalization, pagination prep.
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
import { PRIMAL_TECHNOLOGY_INVENTORY_PDF_MARKER } from "./primal-v52-content";

export const PRIMAL_V55_SOURCE_DOCUMENT_PATH =
  "docs/legal-sources/primal-strategic-agreement-v5.5.md";

export { PRIMAL_TECHNOLOGY_INVENTORY_PDF_MARKER };

const ARTICLE_1_V55 = `This Agreement is between ${KREATE_AGREEMENT_LEGAL_ENTITY} (${KREATE_AGREEMENT_SHORT_NAME}), as service and technology provider, and ${PRIMAL_RACING_GROUP_LLC} and ${PRIMAL_MOTORSPORTS_INC} (together, the Client Parties). Where this Agreement refers to Client, Client means the Client Parties collectively as one strategic customer, except where this Agreement expressly distinguishes obligations of an individual Client Party (including execution and joint and several payment). ${PRIMAL_AGREEMENT_COLLECTIVE_NAME} is used for readability. Each Client Party must execute this Agreement for it to bind that entity. Naming an entity in this Agreement does not bind that entity unless it executes. The proposed service commencement date is November 25, 2026; execution occurs on the actual dates of signature. Each signatory represents that they have authority to bind the entity they sign for. No individual assumes a personal guarantee. Registered entity status, jurisdiction and signing authority remain subject to verification and counsel review before execution.`;

const ARTICLE_2_JOINT_SEVERAL =
  " The Client Parties are jointly and severally obligated for the combined annual commitment of USD $24,000 under this Agreement (not per entity), subject to both Client Parties executing this Agreement and counsel review of the joint and several obligation.";

const ARTICLE_3_REPRESENTATIVES =
  " For Kreate by Design, Matthew Lunger is the authorized commercial representative (Founder & CEO). For Client, JB Layman or another authorized representative designated in writing by a Client Party that has executed this Agreement may approve commercial changes. Representative signing capacity does not create a personal guarantee and remains subject to verified authority.";

const ARTICLE_8_MULTI_ENTITY_CAP =
  " Claims by or among the Client Parties against Kreate by Design under this Agreement share a single aggregate liability cap of $24,000 for the initial term, not a separate cap multiplied by the number of Client Parties.";

const ARTICLE_12_GOVERNING_LAW =
  "Governing law and exclusive venue (proposed for mutual confirmation and counsel review): State of Oregon, with exclusive venue in state or federal courts located in Oregon.";

const SCHEDULE_A_MEETINGS =
  "Provide two strategic meetings per month and monthly performance reports throughout the initial twelve-month term.";

const SCHEDULE_B_SECOND_PERIOD =
  "For months seven through twelve, up to eighty (80) additional dedicated engineering hours may be provided under mutual written allocation. This is not an automatic second one-hundred-twenty (120) hour period.";

const SCHEDULE_B_HOURS_POLICY =
  "Unused dedicated development hours do not roll over to later periods. Kreate by Design-caused delays may extend affected milestones by mutual written agreement. Previously documented contractual commitments are preserved.";

const SCHEDULE_B_CLIENT_TAIL = [
  "Time records distinguish dedicated engineering, routine services, defect correction, and platform product investment. Meeting time is not deducted from engineering capacity unless expressly agreed. Additional development beyond agreed scope, capacity, or existing commitments requires a written change order stating deliverables, fees, deposits, milestones, licensing and recurring costs. Kreate by Design is not obligated to commence additional development before written approval and agreed payment requirements are satisfied.",
  "Technology capability summary:",
  PRIMAL_TECHNOLOGY_INVENTORY_PDF_MARKER,
].join("\n\n");

const SCHEDULE_D_V55_BODY =
  "During the initial term, each Client Party that has executed this Agreement receives a nonexclusive, nontransferable internal-use right to the agreed Primal OS and Driver Portal functionality solely for its existing authorized operations (including Atlanta operations at Atlanta Motorsports Park) and necessary personnel and customer access for those operations. Included functionality carries no additional license fee during this term. Client may authorize its personnel and customers to use applicable interfaces for intended purposes. No license extends to additional subsidiaries, affiliates, acquired businesses, franchisees, independently operated companies or future locations except under separate written commercial terms or previously documented commitments. No resale, sublicensing, franchise deployment, unauthorized copying or source access is granted, subject to nonwaivable law. Kreate by Design may develop Core, Professional and Enterprise editions, with server-side entitlements and separate written commercial terms for optional new modules. Previously promised functionality may not be withdrawn or moved behind a new paywall.";

const SCHEDULE_D_V55_TAIL =
  "After the initial term, hosted access, support, infrastructure and version upgrades require mutual written renewal or a separate license. Optional subscription, enterprise, multi-location, white-label, source access, exclusivity or intellectual property acquisition terms require a separately executed instrument. Vested rights from prior paid engagements remain in effect.";

const SCHEDULE_F_V55_BODY = [
  "Annual commitment: $24,000 combined for the Client Parties, payable as Section 2 provides.",
  "Previously purchased managed hosting (invoice JMENWKFQ-0020) covers November 3, 2026 through November 3, 2027 at no additional hosting charge for that period. Hosting after that period requires separate written renewal unless otherwise agreed.",
  "Google Ads management for existing authorized campaigns is included without additional management fee during the initial term. Client funds advertising spend directly with the platforms. Previously authorized Florida geographic targeting in paid Google Ads is preserved; Florida software implementation, enterprise deployment and additional locations remain subject to Schedule G.",
  "Existing authorized daily advertising budget is approximately sixty dollars ($60), paid by Primal Motorsports. Material campaign expansion, new locations and additional platforms require separately approved scope. Management after the initial term requires mutual written agreement.",
  "As part of the initial annual strategic partnership, Kreate by Design has agreed to absorb the previously invoiced Black Friday landing page development, Google Ads campaign setup and Stripe payment integration services, representing a combined value of $6,250, at no additional charge to Primal Motorsports.",
  "These separate charges have been canceled and incorporated into the initial annual strategic partnership commitment of $24,000. This one-time accommodation does not reduce the annual commitment or establish a precedent for future services, development or integrations.",
  "Third-party charges not expressly included require approval. No additional software or expansion fees become payable without written agreement.",
].join(" ");

const SCHEDULE_G_V55_PREFIX =
  "The Client Parties are named as proposed contracting entities for this strategic partnership. Naming both entities does not grant unrestricted software deployment rights across affiliates, subsidiaries, franchisees or future locations. Existing authorized Atlanta operations remain covered under this Agreement; expanded deployments require separate commercial agreements.";

function polishClientPublicationText(text: string): string {
  let out = applyPrimalV51ClientPartyNaming(String(text ?? ""));
  out = out.replace(
    /satisfied by the \$12,000 payment verified against Stripe invoice PRIMAL-0024/,
    "with the first installment recorded as paid (Stripe invoice PRIMAL-0024)",
  );
  out = out.replace(
    /the first upon execution, (?:satisfied by the \$12,000 payment verified against Stripe invoice PRIMAL-0024|with the first installment recorded as paid \(Stripe invoice PRIMAL-0024\)|the first installment is recorded as paid \(Stripe invoice PRIMAL-0024\)), and the second/,
    "with the first installment recorded as paid (Stripe invoice PRIMAL-0024), and the second",
  );
  return out
    .replace(/\s*\[Counsel to [^\]]+\]/gi, "")
    .replace(/\s*\[Counsel to review scope and insurance alignment\.\]/gi, "")
    .replace(/\s*\[rate and enforceability to be confirmed by counsel\]/gi, "")
    .replace(/\[attach approved inventory and acceptance criteria\]/gi, "as documented in the technology capability summary")
    .replace(/  +/g, " ")
    .trim();
}

function patchArticleBody(number: number, body: string): string {
  let out = polishClientPublicationText(body);
  if (number === 1) return ARTICLE_1_V55;
  if (number === 2 && !out.includes("jointly and severally")) {
    out = out.replace(
      "Renewal requires mutual written agreement.",
      `Renewal requires mutual written agreement.${ARTICLE_2_JOINT_SEVERAL}`,
    );
  }
  if (number === 2) {
    out = out.replace(
      /the first upon execution, (?:satisfied by the \$12,000 payment verified against Stripe invoice PRIMAL-0024|with the first installment recorded as paid \(Stripe invoice PRIMAL-0024\)|the first installment is recorded as paid \(Stripe invoice PRIMAL-0024\)), and the second/,
      "with the first installment recorded as paid (Stripe invoice PRIMAL-0024), and the second",
    );
  }
  if (number === 3) {
    out = out.replace(
      "Only designated representatives [identify by name or role] may approve commercial changes.",
      `Only designated representatives may approve commercial changes.${ARTICLE_3_REPRESENTATIVES}`,
    );
  }
  if (number === 8) {
    out = out.replace(
      "Related claims are treated as one claim.",
      `Related claims are treated as one claim.${ARTICLE_8_MULTI_ENTITY_CAP}`,
    );
  }
  if (number === 9) {
    out = out.replace(
      "Subject to Section 8, Client will defend and indemnify KXD",
      "Subject to Section 8, the Client Parties shall defend and indemnify Kreate by Design",
    );
    out = out.replace(
      "KXD will defend and indemnify Client against",
      "Kreate by Design will defend and indemnify the Client Parties against",
    );
    out = out.replace(
      "Client is responsible for claims arising from its motorsports operations",
      "Each Client Party is responsible for claims arising from its motorsports operations; the Client Parties remain jointly obligated for indemnity and payment obligations attributable to shared Client operations under this Agreement",
    );
  }
  if (number === 12) {
    out = out.replace(
      "Governing law and exclusive venue: [mutually agreed jurisdiction, counsel review].",
      `${ARTICLE_12_GOVERNING_LAW}.`,
    );
    out = out.replace(
      "Client shall give reasonable advance notice",
      "Each Client Party shall give reasonable advance notice",
    );
  }
  return out;
}

function patchScheduleBody(id: string, baseBody: string): string {
  let body = applyPrimalV51ClientPartyNaming(baseBody);
  if (id === "A") {
    body = body.replace(
      /Provide two strategic meetings per month and monthly performance reports during the initial six months; continuation cadence for months seven through twelve: \[confirm\]\./,
      SCHEDULE_A_MEETINGS,
    );
  } else if (id === "B") {
    body = body
      .replace(
        "The second six-month allocation is [confirm before execution]",
        SCHEDULE_B_SECOND_PERIOD,
      )
      .replace("period.;", "period. ")
      .replace(
        "Confirm historical hours and whether Driver Portal commitments are separate from the 120-hour allocation before signing. ",
        "",
      )
      .replace(
        "Unused hours, carryover, historical utilization and the treatment of client-caused delays shall be expressly reconciled before execution [confirm]. ",
        `${SCHEDULE_B_HOURS_POLICY} `,
      )
      .replace(
        "Time records shall distinguish dedicated engineering, routine services, defect correction, and internal product investment. Meeting time is not deducted from engineering capacity unless expressly agreed. ",
        "",
      );
    body = `${body}\n\n${SCHEDULE_B_CLIENT_TAIL}`;
  } else if (id === "C") {
    body = body.replace(
      "To the extent transferable rights in KXD Technology would otherwise vest in Client, Client assigns those rights to KXD upon execution",
      "To the extent transferable rights in Kreate by Design proprietary technology would otherwise vest in a Client Party, each executing Client Party assigns those rights to Kreate by Design upon execution",
    );
  } else if (id === "D") {
    body = `${SCHEDULE_D_V55_BODY}\n\n${SCHEDULE_D_V55_TAIL}`;
  } else if (id === "F") {
    body = SCHEDULE_F_V55_BODY;
  } else if (id === "G") {
    body = `${SCHEDULE_G_V55_PREFIX} ${body}`;
  }
  return polishClientPublicationText(body);
}

export const PRIMAL_V55_MASTER_ARTICLES = PRIMAL_V4_MASTER_ARTICLES.map((row) => ({
  ...row,
  body: patchArticleBody(row.number, row.body),
}));

export const PRIMAL_V55_SCHEDULES = PRIMAL_V4_SCHEDULES.map((row) => ({
  ...row,
  body: patchScheduleBody(row.id, row.body),
}));

export const PRIMAL_V55_PRE_EXECUTION_FOUNDER =
  "Founder review (not client publication): verify Kreate by Design, LLC registration and jurisdiction; Primal Racing Group LLC (Florida) and Primal Motorsports Inc. (Georgia) registration; signing authority; notice contacts; Oregon governing law proposal; joint and several counsel review; founder approval of proposed 120h/80h and meeting cadence; engineering ledger and Driver Portal reconciliation; internal accounting for voided JMENWKFQ-0021 and PRIMAL-0022 (Dec 8, 2026).";

export const PRIMAL_V55_EXECUTION_BLOCK = "";

export const PRIMAL_V55_LEGAL_REVIEW_BLOCKERS = [
  "Verify Kreate by Design, LLC legal entity and jurisdiction (registration confirmation).",
  "Verify Primal Racing Group LLC (Florida) registration and signing authority (JB Layman).",
  "Verify Primal Motorsports Inc. (Georgia) registration and authorized signatory.",
  "Notice addresses and email contacts for each party.",
  "Oregon governing law and venue — proposed; mutual confirmation and counsel review.",
  "Joint and several obligation — both Client Parties must execute; counsel review required.",
  "Combined $24,000 annual commitment (not per entity) — payment allocation between entities.",
  "Liability cap and indemnification — counsel review (multi-entity application).",
  "Privacy and data processing / DPA timing.",
  "Proposed commercial terms (120h + 80h, meetings, reporting) — founder final approval.",
  "Historical development commitments, hour ledger and Driver Portal acceptance criteria.",
  "Expanded deployment / affiliate rights — separate agreements for new locations.",
] as const;

export const PRIMAL_V54_ACCOMMODATION_SUMMARY =
  "USD $6,250 in prior Black Friday landing, Google Ads setup and Stripe integration services absorbed at no additional charge; separate charges canceled and incorporated into the $24,000 annual commitment (Schedule F).";