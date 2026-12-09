import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { composeStrategicMasterAgreementPublicationBody } from "../lib/strategic-master-agreement/compose-body";
import { buildPrimalStrategicAgreementV5Package } from "../lib/strategic-master-agreement/primal-v5/primal-v5-draft";
import { PRIMAL_V53_SOURCE_DOCUMENT_PATH } from "../lib/strategic-master-agreement/primal-v5/primal-v53-content";

const root = process.cwd();
const pkg = buildPrimalStrategicAgreementV5Package(root);
const body = composeStrategicMasterAgreementPublicationBody(pkg);
const md = [
  "# Master Strategic Services & Proprietary Technology Agreement",
  "KREATE BY DESIGN / PRIMAL MOTORSPORTS",
  `Version ${pkg.agreementVersion}`,
  "",
  body,
].join("\n");
const out = join(root, PRIMAL_V53_SOURCE_DOCUMENT_PATH);
writeFileSync(out, md, "utf8");
console.log(`Wrote ${out} (${md.length} chars)`);