/**
 * V5.8 publication HTML + PDF QA artifacts (local, no DB).
 *   npx tsx scripts/capture-strategic-agreement-v58-publication-qa.ts
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { chromium } from "playwright";
import {
  composeStrategicMasterAgreementBody,
  composeStrategicMasterAgreementPublicationBody,
} from "../lib/strategic-master-agreement/compose-body";
import { computeStrategicAgreementDocumentHash } from "../lib/strategic-master-agreement/document-hash";
import { renderStrategicMasterAgreementPdf } from "../lib/strategic-master-agreement/export-pdf";
import { buildPrimalStrategicAgreementV5Package } from "../lib/strategic-master-agreement/primal-v5/primal-v5-draft";
import { resolveStrategicMasterAgreementClientFacingBody } from "../lib/strategic-master-agreement/resolve-client-facing";
import { findUnresolvedStrategicPublicationPlaceholders } from "../lib/strategic-master-agreement/normalize-publication-body";
import { StrategicAgreementPublicationBody } from "../components/strategic-agreement/StrategicAgreementPublicationBody";
import { KxdAgreementDocument } from "../components/agreement/KxdAgreementDocument";

async function main() {
  const pkg = buildPrimalStrategicAgreementV5Package();
  const body = composeStrategicMasterAgreementBody(pkg);
  const clientFacing = resolveStrategicMasterAgreementClientFacingBody({
    body,
    legalProvisions: { strategicMasterAgreement: pkg },
  });
  const publication = composeStrategicMasterAgreementPublicationBody(pkg);
  const documentHash = computeStrategicAgreementDocumentHash({
    agreementVersion: pkg.agreementVersion,
    clientFacingBody: clientFacing,
  });
  const unresolved = findUnresolvedStrategicPublicationPlaceholders(clientFacing);
  if (unresolved.length > 0) {
    throw new Error(`Unresolved placeholders after display normalization: ${unresolved.join(", ")}`);
  }

  const publicationBody = React.createElement(StrategicAgreementPublicationBody, {
    text: clientFacing,
    variant: "signing",
  });
  const markup = renderToStaticMarkup(
    React.createElement(KxdAgreementDocument, {
      variant: "signing",
      eyebrow: "Agreement",
      showDocumentFooter: false,
      children: publicationBody,
    }),
  );

  const outDir = join(process.cwd(), "storage/qa-screenshots/primal-strategic-agreement-v58-publication");
  mkdirSync(outDir, { recursive: true });

  const cssPath = join(process.cwd(), "design-system/agreement/kxd-agreement-document.css");
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Primal Strategic Agreement v5.8 publication QA</title>
  <link rel="stylesheet" href="file://${cssPath}" />
  <style>
    body { margin: 0; background: #1a1816; padding: 1.25rem; }
    .kxd-agreement-doc-card { max-width: 44rem; margin: 0 auto; background: #f7f3eb; border: 1px solid rgba(194,170,114,.28); padding: 1.25rem; }
  </style>
</head>
<body>
  <div class="kxd-agreement-doc-island">${markup}</div>
</body>
</html>`;

  const htmlPath = join(outDir, "publication-rendered.html");
  writeFileSync(htmlPath, html);

  const pdf = await renderStrategicMasterAgreementPdf({
    title: pkg.title,
    version: pkg.agreementVersion,
    reviewStatusLabel: pkg.reviewStatusLabel,
    body: clientFacing,
  });
  const pdfPath = join(outDir, "primal-strategic-agreement-v58-draft.pdf");
  writeFileSync(pdfPath, pdf);

  writeFileSync(
    join(outDir, "certification-meta.json"),
    `${JSON.stringify(
      {
        agreementVersion: pkg.agreementVersion,
        documentHash,
        markerInCanonicalPublication: (publication.match(/\[\[TECHNOLOGY_CAPABILITY_TABLE\]\]/g) ?? [])
          .length,
        unresolvedPlaceholdersAfterNormalize: unresolved,
        htmlPath: htmlPath.replace(`${process.cwd()}/`, ""),
        pdfPath: pdfPath.replace(`${process.cwd()}/`, ""),
        generatedAt: new Date().toISOString(),
      },
      null,
      2,
    )}\n`,
  );

  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(`file://${htmlPath}`);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: join(outDir, "desktop-schedule-b-tech-table.png"), fullPage: true });
  const techTable = await page.$(".kxd-agreement-doc__tech-table");
  if (techTable) {
    await techTable.screenshot({ path: join(outDir, "technology-capability-table.png") });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: join(outDir, "mobile-publication.png"), fullPage: true });
  await browser.close();

  console.log(`Wrote ${outDir}`);
  console.log(`Document hash (unchanged canonical): ${documentHash}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});