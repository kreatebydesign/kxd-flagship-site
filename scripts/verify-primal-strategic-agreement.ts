/**
 * Primal strategic master agreement — v4 certification checks.
 *   npx tsx scripts/verify-primal-strategic-agreement.ts
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { buildTypedSignature } from "../lib/proposal-lifecycle/signatures";
import { composeStrategicMasterAgreementBody } from "../lib/strategic-master-agreement/compose-body";
import { computeStrategicAgreementDocumentHash } from "../lib/strategic-master-agreement/document-hash";
import { parseStrategicMasterAgreementPackage } from "../lib/strategic-master-agreement/parse-package";
import {
  buildPrimalStrategicAgreementV4Package,
  PRIMAL_STRATEGIC_AGREEMENT_TITLE,
  readPrimalV4SourceSha256,
} from "../lib/strategic-master-agreement/primal-v4-draft";
import {
  PRIMAL_V4_MASTER_ARTICLES,
  PRIMAL_V4_SOURCE_DOCUMENT_PATH,
} from "../lib/strategic-master-agreement/primal-v4-content";
import { formatPrimalFounderConfidentialNotes } from "../lib/strategic-master-agreement/primal-founder-account";
import { resolveStrategicMasterAgreementClientFacingBody } from "../lib/strategic-master-agreement/resolve-client-facing";

const root = process.cwd();

function read(rel: string): string {
  return readFileSync(join(root, rel), "utf8");
}

let passed = 0;
function ok(label: string) {
  passed += 1;
  console.log(`  ✓ ${label}`);
}

const pkg = buildPrimalStrategicAgreementV4Package();
assert.equal(pkg.agreementVersion, "4.0");
assert.equal(pkg.commercial.annualStrategicServicesUsd, 24_000);
assert.equal(pkg.schedules.length, 7);
assert.equal(pkg.masterArticles?.length, 12);
assert.equal(pkg.portalReviewEnabled, false);
assert.equal(pkg.signingConfigured, false);
ok("Primal v4.0 package baseline");

const body = composeStrategicMasterAgreementBody(pkg);
assert.match(body, /SCHEDULE G/);
assert.match(body, /PRIMAL-0024/);
assert.match(body, /not for signature/i);
assert.doesNotMatch(body, /placeholder schedule/i);
ok("Composed body uses v4 legal text");

const md = read(PRIMAL_V4_SOURCE_DOCUMENT_PATH);
const mdHash = createHash("sha256").update(md).digest("hex");
assert.equal(pkg.sourceDocument?.contentSha256, readPrimalV4SourceSha256());
assert.equal(mdHash, readPrimalV4SourceSha256());
ok("Source document SHA-256 matches repo file");

for (const article of PRIMAL_V4_MASTER_ARTICLES) {
  assert.ok(body.includes(article.body.slice(0, 48)), `missing article ${article.number}`);
}
ok("All master articles present in composed body");

const parsed = parseStrategicMasterAgreementPackage({ strategicMasterAgreement: pkg });
assert.ok(parsed);
ok("Package round-trips through legalProvisions parser");

const clientBody = resolveStrategicMasterAgreementClientFacingBody({
  body,
  legalProvisions: { strategicMasterAgreement: pkg },
});
const hash = computeStrategicAgreementDocumentHash({
  agreementVersion: pkg.agreementVersion,
  clientFacingBody: clientBody,
});
assert.ok(hash.length >= 64);
ok("Document hash derived from client-facing text");

const founder = formatPrimalFounderConfidentialNotes();
assert.match(founder, /executive note id 3/i);
assert.match(founder, /in_1UfiTjH7v7C2pv8kPp1njRAa/);
assert.match(founder, /in_1UitzyH7v7C2pv8kx5wFVxTo/);
assert.doesNotMatch(clientBody, /executive note id 3/i);
ok("Founder stripe references stay out of client-facing body");

const first = pkg.commercial.installments[0];
const second = pkg.commercial.installments[1];
assert.equal(first.paymentStatus, "paid-verified-stripe");
assert.equal(second.paymentStatus, "stripe-draft-not-issued");
assert.equal(second.contingentOnRenewal, false);
ok("Verified Stripe commercial records");

assert.equal(pkg.legalReviewBlockers?.length, 10);
ok("Legal-review blockers preserved");

const sig = buildTypedSignature({
  legalName: "Synthetic Signer",
  title: "CEO",
  entityName: "Synthetic Co",
  email: "signer@test.invalid",
  typedAcknowledgment: "Synthetic Signer",
  authorityConfirmed: true,
  electronicRecordsConsent: true,
  actorRole: "client",
  documentHash: hash,
});
assert.ok(sig.signatureHash);
ok("Typed signature harness accepts strategic document hash");

assert.match(read("components/strategic-agreement/StrategicMasterAgreementReview.tsx"), /workspace-banner/);
ok("Premium review workspace banner present");

console.log(`\nPassed ${passed} checks (${PRIMAL_STRATEGIC_AGREEMENT_TITLE} v4.0).`);
console.log(`Document hash (preview): ${hash}\n`);