/**
 * Targeted checks: client signing recipient validation + founder/API guardrails (no DB).
 *   npx tsx scripts/verify-strategic-signing-issuance.ts
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { normalizeStrategicSigningRecipient } from "../lib/strategic-master-agreement/signing/recipient";
import { resolveStrategicClientReviewStatusLabel } from "../lib/strategic-master-agreement/workspace-presentation";
import { buildPrimalStrategicAgreementV5Package } from "../lib/strategic-master-agreement/primal-v5/primal-v5-draft";

const root = process.cwd();

function read(rel: string): string {
  return readFileSync(join(root, rel), "utf8");
}

let passed = 0;
function ok(label: string) {
  passed += 1;
  console.log(`  ✓ ${label}`);
}

assert.throws(
  () => normalizeStrategicSigningRecipient({ recipientName: "", recipientEmail: "a@b.com" }),
  /legal name/i,
);
assert.throws(
  () => normalizeStrategicSigningRecipient({ recipientName: "JB", recipientEmail: "bad" }),
  /valid recipient email/i,
);
const normalized = normalizeStrategicSigningRecipient({
  recipientName: "  JB Layman ",
  recipientEmail: "JB.Layman@PrimalMotorsports.com ",
});
assert.equal(normalized.recipientName, "JB Layman");
assert.equal(normalized.recipientEmail, "jb.layman@primalmotorsports.com");
ok("Recipient normalizer trims and lowercases email");

const prevVercel = process.env.VERCEL_ENV;
process.env.VERCEL_ENV = "production";
try {
  assert.throws(
    () =>
      normalizeStrategicSigningRecipient({
        recipientName: "Jordan",
        recipientEmail: "jordan.signer@qa.invalid",
      }),
    /QA recipient/i,
  );
} finally {
  if (prevVercel === undefined) delete process.env.VERCEL_ENV;
  else process.env.VERCEL_ENV = prevVercel;
}
ok("QA recipient blocked in production environment");

const pkg = buildPrimalStrategicAgreementV5Package();
const enabled = { ...pkg, executionWorkflowEnabled: true, signingConfigured: true };
const clientLabel = resolveStrategicClientReviewStatusLabel({
  pkg: enabled,
  contractStatus: "sent-for-signature",
});
assert.match(clientLabel, /approved for client signature/i);
assert.doesNotMatch(clientLabel, /publication execution copy/i);
ok("Client review status label is neutral for sent-for-signature");

const route = read("app/api/admin/operations/strategic-agreement/[contractId]/signing-link/route.ts");
assert.match(route, /confirmReissue/);
ok("Signing-link API requires confirmReissue for active tokens");

const toolbar = read("components/strategic-agreement/StrategicAgreementFounderToolbar.tsx");
assert.match(toolbar, /Issue client signing link/);
assert.match(toolbar, /showQaLink/);
assert.match(toolbar, /NODE_ENV !== "production"/);
assert.match(toolbar, /Copy signing link \(QA\)/);
assert.match(toolbar, /confirmReissue: true/);
assert.match(toolbar, /Token prefix/);
assert.match(toolbar, /Primal Strategic Agreement v/);
ok("Founder toolbar: client issuance UI, reconciliation, gated QA");

console.log(`\nStrategic signing issuance: ${passed} checks passed.`);