/**
 * Renders v5 draft PDF to storage for visual QA (no auth).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { composeStrategicMasterAgreementBody } from "../lib/strategic-master-agreement/compose-body";
import { renderStrategicMasterAgreementPdf } from "../lib/strategic-master-agreement/export-pdf";
import { resolveStrategicMasterAgreementClientFacingBody } from "../lib/strategic-master-agreement/resolve-client-facing";
import { buildPrimalStrategicAgreementV5Package } from "../lib/strategic-master-agreement/primal-v5/primal-v5-draft";

async function main() {
  const pkg = buildPrimalStrategicAgreementV5Package();
  const body = composeStrategicMasterAgreementBody(pkg);
  const clientBody = resolveStrategicMasterAgreementClientFacingBody({
    body,
    legalProvisions: { strategicMasterAgreement: pkg },
  });
  const pdf = await renderStrategicMasterAgreementPdf({
    title: pkg.title,
    version: pkg.agreementVersion,
    reviewStatusLabel: pkg.reviewStatusLabel,
    clientDisplayName: pkg.clientDisplayName,
    body: clientBody,
    variant: "black-gold",
    commercial: pkg.commercial,
  });
  const dir = join(process.cwd(), "storage/qa-screenshots/primal-strategic-agreement");
  mkdirSync(dir, { recursive: true });
  const out = join(dir, `primal-strategic-agreement-v${pkg.agreementVersion}-final.pdf`);
  writeFileSync(out, pdf);
  console.log(`Wrote ${out} (${pdf.length} bytes)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});