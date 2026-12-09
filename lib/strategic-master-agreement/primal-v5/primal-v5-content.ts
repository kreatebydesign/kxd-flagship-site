/**
 * Primal strategic agreement v5.0 reconciliation draft — additive to v4 legal foundation.
 */

import { applyPrimalV51ClientPartyNaming } from "./client-party-naming";
import { buildClientFacingTechnologyInventorySummary } from "./technology-inventory";
import {
  PRIMAL_V4_EXECUTION_BLOCK,
  PRIMAL_V4_MASTER_ARTICLES,
  PRIMAL_V4_SCHEDULES,
} from "../primal-v4-content";

export const PRIMAL_V5_SOURCE_DOCUMENT_PATH =
  "docs/legal-sources/primal-strategic-agreement-v5.md";

const SCHEDULE_B_V5_EXTRA = [
  "Reconciliation framework (v5): Before execution, the parties will attach a founder-approved engineering ledger identifying historical hours consumed, remaining capacity under the initial allocation, and whether Driver Portal baseline obligations are classified as existing contractual commitment versus included-engineering hours. Kreate by Design-funded reusable product development is not billable as client hours without written classification.",
  "Technology inventory summary (client-facing):",
  buildClientFacingTechnologyInventorySummary(),
].join("\n\n");

const SCHEDULE_D_V5_EXTRA =
  "Software continuity (v5): Hosted access, support, infrastructure and version upgrades after the initial term require mutual written renewal or a separate license; Kreate by Design is not obligated to provide indefinite uncompensated hosting or development. Transition assistance, data export formats and reasonable notice before material discontinuation are as stated in Section 11 and this Schedule. Optional arrangements (subscription, annual license, perpetual internal-use, dedicated deployment, enterprise or multi-location license, white-label, source access, exclusivity or IP acquisition) require a separately executed instrument with commercial terms; none are granted here. Vested rights from verified prior agreements remain in effect.";

const SCHEDULE_F_V5_EXTRA =
  "Accommodation timing (v5.1): The $6,250 accommodation is effective only after mutual execution and founder-authorized accounting treatment. As verified in Stripe read-only review dated December 5, 2026, invoice JMENWKFQ-0021 ($1,750) and invoice PRIMAL-0022 ($4,500) were open and fully unpaid. Kreate by Design will not record fictitious payments or mark invoices paid without actual settlement or authorized credit.";

const SCHEDULE_B_SECOND_PERIOD_V51 =
  "The second six-month allocation requires founder approval before execution; under the Option A framework, up to 80 dedicated development hours are recommended for months 7–12 (not an automatic second 120-hour allocation).";

function patchScheduleBody(id: string, baseBody: string): string {
  let body = baseBody;
  if (id === "B") {
    body = body.replace(
      "The second six-month allocation is [confirm before execution]",
      SCHEDULE_B_SECOND_PERIOD_V51,
    );
    body = `${body}\n\n${SCHEDULE_B_V5_EXTRA}`;
  } else if (id === "D") {
    body = `${body}\n\n${SCHEDULE_D_V5_EXTRA}`;
  } else if (id === "F") {
    body = `${body}\n\n${SCHEDULE_F_V5_EXTRA}`;
  }
  return applyPrimalV51ClientPartyNaming(body);
}

export const PRIMAL_V5_MASTER_ARTICLES = PRIMAL_V4_MASTER_ARTICLES.map((row) => ({
  ...row,
  body: applyPrimalV51ClientPartyNaming(row.body),
}));

export const PRIMAL_V5_SCHEDULES = PRIMAL_V4_SCHEDULES.map((row) => ({
  ...row,
  body: patchScheduleBody(row.id, row.body),
}));

export const PRIMAL_V5_PRE_EXECUTION = applyPrimalV51ClientPartyNaming(
  "Before signature (v5.1 final commercial review), the parties shall complete legal entities, governing law, second-period development selection (Option A framework recommended: up to 80 dedicated hours months 7–12, not an automatic second 120), historical engineering ledger, approved technology inventory, prior agreement inventory, and counsel review of liability, privacy and payments. Stripe accommodation invoices verified open December 5, 2026. Version 4.0 remains archival; execution of v5.1 supersedes v4.0 only upon authorized signature.",
);

export const PRIMAL_V5_EXECUTION_BLOCK = applyPrimalV51ClientPartyNaming(
  PRIMAL_V4_EXECUTION_BLOCK.replace(
    "Not for signature until review complete",
    "V5.1 final commercial review — not for signature until review complete",
  ),
);

export const PRIMAL_V5_LEGAL_REVIEW_BLOCKERS = [
  "Exact registered legal entities (Kreate by Design and Primal).",
  "Governing law and exclusive venue.",
  "Second six-month development allocation (founder must select option).",
  "Historical engineering ledger and Driver Portal hour classification.",
  "Accommodation accounting treatment on execution (Stripe open status verified 2026-12-05).",
  "Included software inventory and approved feature list.",
  "Prior signed agreements — confirm supersession vs amendment.",
  "Liability, indemnity, collection, privacy and nonrecourse provisions (counsel review).",
  "Data processing obligations and DPA timing.",
  "Historical intellectual property and license commitments.",
  "Meeting and reporting cadence for months seven through twelve.",
  "Notice addresses and authorized representative designations.",
  "Founder authorization of $6,250 accommodation accounting treatment.",
] as const;