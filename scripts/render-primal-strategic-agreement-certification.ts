/**
 * Local certification artifact — PDF + metadata (no DB, no sends).
 *   npx tsx scripts/render-primal-strategic-agreement-certification.ts
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildPrimalStrategicAgreementV4Package } from "../lib/strategic-master-agreement/primal-v4-draft";
import { composeStrategicMasterAgreementBody } from "../lib/strategic-master-agreement/compose-body";
import { resolveStrategicMasterAgreementClientFacingBody } from "../lib/strategic-master-agreement/resolve-client-facing";
import { computeStrategicAgreementDocumentHash } from "../lib/strategic-master-agreement/document-hash";
import { renderStrategicMasterAgreementPdf } from "../lib/strategic-master-agreement/export-pdf";

async function main() {
  const pkg = buildPrimalStrategicAgreementV4Package();
  const body = composeStrategicMasterAgreementBody(pkg);
  const clientFacing = resolveStrategicMasterAgreementClientFacingBody({
    body,
    legalProvisions: { strategicMasterAgreement: pkg },
  });
  const documentHash = computeStrategicAgreementDocumentHash({
    agreementVersion: pkg.agreementVersion,
    clientFacingBody: clientFacing,
  });

  const pdf = await renderStrategicMasterAgreementPdf({
    title: pkg.title,
    version: pkg.agreementVersion,
    reviewStatusLabel: pkg.reviewStatusLabel,
    body: clientFacing,
  });

  const outDir = join(process.cwd(), "storage/qa-screenshots/primal-strategic-agreement");
  mkdirSync(outDir, { recursive: true });
  const pdfPath = join(outDir, "primal-strategic-agreement-v4-internal-review.pdf");
  writeFileSync(pdfPath, pdf);
  writeFileSync(
    join(outDir, "certification-meta.json"),
    `${JSON.stringify(
      {
        agreementVersion: pkg.agreementVersion,
        documentHash,
        sourceSha256: pkg.sourceDocument?.contentSha256,
        pdfPath: pdfPath.replace(`${process.cwd()}/`, ""),
        generatedAt: new Date().toISOString(),
      },
      null,
      2,
    )}\n`,
  );

  console.log(`Wrote ${pdfPath}`);
  console.log(`Document hash: ${documentHash}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});