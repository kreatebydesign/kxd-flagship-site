/**
 * Primal strategic master agreement — v5 reconciliation draft checks.
 *   npx tsx scripts/verify-primal-strategic-agreement-v5.ts
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import {
  composeStrategicMasterAgreementBody,
  composeStrategicMasterAgreementPublicationBody,
} from "../lib/strategic-master-agreement/compose-body";
import { computeStrategicAgreementDocumentHash } from "../lib/strategic-master-agreement/document-hash";
import { parseStrategicMasterAgreementPackage } from "../lib/strategic-master-agreement/parse-package";
import {
  buildPrimalStrategicAgreementV5Package,
  readPrimalV5SourceSha256,
} from "../lib/strategic-master-agreement/primal-v5/primal-v5-draft";
import { PRIMAL_V58_SOURCE_DOCUMENT_PATH } from "../lib/strategic-master-agreement/primal-v5/primal-v58-content";
import { formatPrimalV5FounderExecutiveNotes } from "../lib/strategic-master-agreement/primal-v5/founder-assessments";
import { resolveStrategicMasterAgreementClientFacingBody } from "../lib/strategic-master-agreement/resolve-client-facing";
import { isPrimalStrategicSigningBlocked } from "../lib/strategic-master-agreement/primal-guard";
import { buildPrimalStrategicAgreementV4Package } from "../lib/strategic-master-agreement/primal-v4-draft";

const root = process.cwd();

function read(rel: string): string {
  return readFileSync(join(root, rel), "utf8");
}

let passed = 0;
function ok(label: string) {
  passed += 1;
  console.log(`  ✓ ${label}`);
}

const pkg = buildPrimalStrategicAgreementV5Package();
assert.equal(pkg.agreementVersion, "5.8");
assert.ok((pkg.priorVersions ?? []).some((v) => v.version === "5.7"));
assert.equal(pkg.commercial.annualStrategicServicesUsd, 24_000);
assert.ok((pkg.priorVersions ?? []).some((v) => v.version === "5.6"));
assert.equal(pkg.schedules.length, 7);
assert.ok(isPrimalStrategicSigningBlocked(pkg.seedKey, pkg));
assert.ok(!isPrimalStrategicSigningBlocked(pkg.seedKey, { ...pkg, executionWorkflowEnabled: true }));
assert.equal(pkg.signingConfigured, false);
assert.ok((pkg.priorVersions ?? []).some((v) => v.version === "4.0"));
ok("Primal v5.0 package baseline");

const v4 = buildPrimalStrategicAgreementV4Package();
assert.equal(v4.agreementVersion, "4.0");
ok("V4 package builder unchanged (immutable)");

const body = composeStrategicMasterAgreementBody(pkg);
assert.doesNotMatch(body, /FOUNDER-ONLY PROFITABILITY/i);
const publication = composeStrategicMasterAgreementPublicationBody(pkg);
assert.match(publication, /Technology capability summary/i);
assert.match(publication, /mutual written agreement/i);
assert.doesNotMatch(publication, /Option A/i);
assert.doesNotMatch(publication, /fictitious payment/i);
assert.match(publication, /jointly and severally/i);
assert.match(publication, /Primal Racing Group LLC/i);
assert.match(publication, /have been canceled and incorporated/i);
assert.match(publication, /recorded as paid/i);
assert.match(publication, /Client means the Client Parties collectively/i);
assert.match(publication, /laws of the State of Oregon/i);
assert.doesNotMatch(publication, /counsel review/i);
assert.doesNotMatch(publication, /proposed for mutual/i);
assert.doesNotMatch(publication, /subject to verification and counsel/i);
assert.match(publication, /JMENWKFQ-0020/i);
assert.match(publication, /twelve-month term/i);
assert.doesNotMatch(publication, /outstanding balances of up to/i);
assert.doesNotMatch(publication, /open invoices/i);
assert.doesNotMatch(publication, /period\.;/);
assert.match(publication, /Ongoing strategic services/i);
ok("Publication body is client-ready; internal banners isolated");

assert.equal(
  pkg.commercial.invoiceAccommodations.every((r) => r.status === "void-completed"),
  true,
);
ok("Stripe accommodation invoices marked void-completed in commercial record");

const md = read(PRIMAL_V58_SOURCE_DOCUMENT_PATH);
const mdHash = createHash("sha256").update(md).digest("hex");
assert.equal(pkg.sourceDocument?.contentSha256, readPrimalV5SourceSha256());
assert.equal(mdHash, readPrimalV5SourceSha256());
ok("V5 source document SHA-256 matches repo file");

const founder = formatPrimalV5FounderExecutiveNotes();
assert.match(founder, /STRIPE READ-ONLY/i);
assert.match(founder, /DEVELOPMENT ALLOCATION/i);
const clientBody = resolveStrategicMasterAgreementClientFacingBody({
  body,
  legalProvisions: { strategicMasterAgreement: pkg },
});
assert.doesNotMatch(clientBody, /DEVELOPMENT ALLOCATION OPTIONS/i);
assert.doesNotMatch(clientBody, /PRE-EXECUTION RECONCILIATION/i);
assert.doesNotMatch(clientBody, /FOUNDER-ONLY PROFITABILITY/i);
assert.match(clientBody, /SCHEDULE G/i);
assert.equal(pkg.founderCommercialTermsApproved, true);
ok("Founder notes isolated from client-facing resolver");

const previewPage = read(
  "app/admin/operations/(studio)/client-command/[clientId]/commercial/strategic-agreement/[contractId]/preview/page.tsx",
);
assert.doesNotMatch(previewPage, /composeStrategicMasterPreamble/);
assert.match(previewPage, /loaded\.clientFacingBody/);
ok("Client preview uses full client-facing publication body");

const toolbar = read("components/strategic-agreement/StrategicAgreementFounderToolbar.tsx");
assert.doesNotMatch(toolbar, /Primal v4 draft/i);
assert.match(toolbar, /Primal Strategic Agreement v/);
ok("Founder toolbar uses V5.8 lifecycle copy");

const hash = computeStrategicAgreementDocumentHash({
  agreementVersion: pkg.agreementVersion,
  clientFacingBody: clientBody,
});
assert.ok(hash.length >= 64);
ok("Document hash derived from client-facing text");

const parsed = parseStrategicMasterAgreementPackage({ strategicMasterAgreement: pkg });
assert.ok(parsed);
assert.equal(parsed!.developmentGovernance.trackedItems.length, 15);
ok("Package round-trips; technology tracked items present");

assert.match(read("components/strategic-agreement/PrimalStrategicFounderWorkspace.tsx"), /founder-only/i);
ok("Founder reconciliation workspace component present");

console.log(`\nPrimal strategic agreement v5: ${passed} checks passed.`);