/**
 * Executed strategic agreement storage adapter (local dev certification).
 *   npx tsx scripts/verify-strategic-executed-document-storage.ts
 */
import { createHash } from "node:crypto";
import { describeCommercialBlobCredentialState } from "../lib/proposal-lifecycle/documents/storage/vercel-blob";
import { getDefaultCommercialDocumentStorageAdapter } from "../lib/proposal-lifecycle/documents/storage/resolve";
import {
  persistStrategicExecutedAgreementPdf,
  readStrategicExecutedAgreementPdf,
} from "../lib/strategic-master-agreement/signing/executed-document-storage";

let pass = 0;
function ok(label: string) {
  pass += 1;
  console.log(`  ✓ ${label}`);
}

const blob = describeCommercialBlobCredentialState();
console.log("\nBlob credential state (names only):", {
  canAuthenticate: blob.canAuthenticate,
  readWriteTokenPresent: blob.readWriteTokenPresent,
  storeIdPresent: blob.storeIdPresent,
  oidcTokenPresent: blob.oidcTokenPresent,
});

const adapter = getDefaultCommercialDocumentStorageAdapter();
ok(`default adapter: ${adapter.provider}`);

const sample = Buffer.from("%PDF-1.3 strategic-executed-storage-test");
const saved = await persistStrategicExecutedAgreementPdf({ contractId: 99999, pdf: sample });
ok("persist executed PDF");

const roundTrip = await readStrategicExecutedAgreementPdf(saved.ref);
const hash = createHash("sha256").update(roundTrip).digest("hex");
if (hash !== saved.ref.contentSha256) throw new Error("checksum mismatch on read");
ok("read round-trip checksum");

const dup = await persistStrategicExecutedAgreementPdf({ contractId: 99999, pdf: sample });
if (dup.ref.contentSha256 !== saved.ref.contentSha256) throw new Error("duplicate write changed hash");
ok("idempotent persist same bytes");

console.log(`\n${pass} storage checks passed.\n`);