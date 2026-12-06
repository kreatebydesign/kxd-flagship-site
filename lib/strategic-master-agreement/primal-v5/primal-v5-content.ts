/**
 * Primal strategic agreement v5.0 reconciliation draft — additive to v4 legal foundation.
 */

import { buildClientFacingTechnologyInventorySummary } from "./technology-inventory";
import {
  PRIMAL_V4_EXECUTION_BLOCK,
  PRIMAL_V4_MASTER_ARTICLES,
  PRIMAL_V4_SCHEDULES,
} from "../primal-v4-content";

export const PRIMAL_V5_SOURCE_DOCUMENT_PATH =
  "docs/legal-sources/primal-strategic-agreement-v5.md";

const SCHEDULE_B_V5_EXTRA = [
  "Reconciliation framework (v5): Before execution, the parties will attach a founder-approved engineering ledger identifying historical hours consumed, remaining capacity under the initial allocation, and whether Driver Portal baseline obligations are classified as existing contractual commitment versus included-engineering hours. KXD-funded reusable product development is not billable as client hours without written classification.",
  "Technology inventory summary (client-facing):",
  buildClientFacingTechnologyInventorySummary(),
].join("\n\n");

const SCHEDULE_D_V5_EXTRA =
  "Software continuity (v5): Hosted access, support, infrastructure and version upgrades after the initial term require mutual written renewal or a separate license; KXD is not obligated to provide indefinite uncompensated hosting or development. Transition assistance, data export formats and reasonable notice before material discontinuation are as stated in Section 11 and this Schedule. Optional arrangements (subscription, annual license, perpetual internal-use, dedicated deployment, enterprise or multi-location license, white-label, source access, exclusivity or IP acquisition) require a separately executed instrument with commercial terms; none are granted here. Vested rights from verified prior agreements remain in effect.";

const SCHEDULE_F_V5_EXTRA =
  "Accommodation timing (v5): The $6,250 accommodation is effective only after mutual execution, founder-authorized accounting treatment, and read-only verification that invoice JMENWKFQ-0021 and PRIMAL-0022 remain open and unpaid as represented. KXD will not record fictitious payments or mark invoices paid without actual settlement or authorized credit.";

function patchScheduleBody(id: string, baseBody: string): string {
  if (id === "B") return `${baseBody}\n\n${SCHEDULE_B_V5_EXTRA}`;
  if (id === "D") return `${baseBody}\n\n${SCHEDULE_D_V5_EXTRA}`;
  if (id === "F") return `${baseBody}\n\n${SCHEDULE_F_V5_EXTRA}`;
  return baseBody;
}

export const PRIMAL_V5_MASTER_ARTICLES = PRIMAL_V4_MASTER_ARTICLES;

export const PRIMAL_V5_SCHEDULES = PRIMAL_V4_SCHEDULES.map((row) => ({
  ...row,
  body: patchScheduleBody(row.id, row.body),
}));

export const PRIMAL_V5_PRE_EXECUTION =
  "Before signature (v5 reconciliation), the parties shall complete legal entities, governing law, second-period development selection, historical engineering ledger, Stripe invoice verification for accommodations, approved technology inventory, prior agreement inventory, and counsel review of liability, privacy and payments. Version 4.0 remains an archival draft; this v5.0 text supersedes v4.0 only upon authorized execution.";

export const PRIMAL_V5_EXECUTION_BLOCK = PRIMAL_V4_EXECUTION_BLOCK.replace(
  "Not for signature until review complete",
  "V5.0 reconciliation draft — not for signature until review complete",
);

export const PRIMAL_V5_LEGAL_REVIEW_BLOCKERS = [
  "Exact registered legal entities (KXD and Primal).",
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