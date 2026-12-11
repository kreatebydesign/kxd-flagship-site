/**
 * Strategic agreement HTML publication rendering — marker substitution and placeholders.
 *   npm run verify:strategic-agreement-publication-rendering
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  composeStrategicMasterAgreementBody,
  composeStrategicMasterAgreementPublicationBody,
} from "../lib/strategic-master-agreement/compose-body";
import { computeStrategicAgreementDocumentHash } from "../lib/strategic-master-agreement/document-hash";
import { buildPrimalStrategicAgreementV5Package } from "../lib/strategic-master-agreement/primal-v5/primal-v5-draft";
import { PRIMAL_TECHNOLOGY_INVENTORY_PDF_MARKER } from "../lib/strategic-master-agreement/primal-v5/primal-v52-content";
import { buildClientFacingTechnologyInventoryTableRows } from "../lib/strategic-master-agreement/primal-v5/technology-inventory";
import {
  findUnresolvedStrategicPublicationPlaceholders,
  normalizeStrategicPublicationBodyForDisplay,
} from "../lib/strategic-master-agreement/normalize-publication-body";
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

const pkg = buildPrimalStrategicAgreementV5Package();
const body = composeStrategicMasterAgreementBody(pkg);
const publication = composeStrategicMasterAgreementPublicationBody(pkg);
const clientBody = resolveStrategicMasterAgreementClientFacingBody({
  body,
  legalProvisions: { strategicMasterAgreement: pkg },
});

const markerCount = (publication.match(/\[\[TECHNOLOGY_CAPABILITY_TABLE\]\]/g) ?? []).length;
assert.equal(markerCount, 1, "canonical publication retains exactly one PDF table marker");
ok("Canonical V5.8 publication has one technology table marker (hash text unchanged)");

const hashWithMarker = computeStrategicAgreementDocumentHash({
  agreementVersion: pkg.agreementVersion,
  clientFacingBody: clientBody,
});
assert.equal(hashWithMarker.length, 64);
assert.match(clientBody, /\[\[TECHNOLOGY_CAPABILITY_TABLE\]\]/);
ok("Client-facing body still contains marker for frozen hash alignment");

const normalized = normalizeStrategicPublicationBodyForDisplay(clientBody);
assert.doesNotMatch(normalized, /\[\[[A-Z0-9_]+\]\]/);
const unresolved = findUnresolvedStrategicPublicationPlaceholders(clientBody);
assert.deepEqual(unresolved, []);
ok("Display normalization removes all [[PLACEHOLDER]] tokens");

assert.match(normalized, /Technology capability summary/i);
const rows = buildClientFacingTechnologyInventoryTableRows();
assert.ok(rows.length >= 14);
assert.ok(rows.every((r) => r.capability.trim().length > 0));
ok(`Authoritative client technology table has ${rows.length} rows`);

const clientReader = read("components/strategic-agreement/StrategicAgreementClientReader.tsx");
assert.match(clientReader, /StrategicAgreementPublicationBody/);
assert.doesNotMatch(clientReader, /AgreementDocumentBody/);
ok("Client preview and signing reader use publication body renderer");

const publicationBody = read(
  "components/strategic-agreement/StrategicAgreementPublicationBody.tsx",
);
assert.match(publicationBody, /Technology capability summary/);
assert.match(publicationBody, /buildClientFacingTechnologyInventoryTableRows/);
ok("Publication body component mirrors PDF technology table hook");

const pdfBody = read("lib/strategic-master-agreement/strategic-agreement-pdf-body.tsx");
assert.match(pdfBody, /PRIMAL_TECHNOLOGY_INVENTORY_PDF_MARKER/);
ok("PDF body path still resolves marker (unchanged contractual bytes)");

const previewPage = read(
  "app/admin/operations/(studio)/client-command/[clientId]/commercial/strategic-agreement/[contractId]/preview/page.tsx",
);
assert.match(previewPage, /StrategicAgreementClientReader/);
ok("Admin client preview routes through StrategicAgreementClientReader");

console.log(`\nStrategic agreement publication rendering: ${passed} checks passed.`);