import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { composeStrategicMasterAgreementPublicationBody } from "../lib/strategic-master-agreement/compose-body";
import { buildPrimalStrategicAgreementV5Package } from "../lib/strategic-master-agreement/primal-v5/primal-v5-draft";
import { PRIMAL_V58_SOURCE_DOCUMENT_PATH } from "../lib/strategic-master-agreement/primal-v5/primal-v58-content";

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
writeFileSync(join(root, PRIMAL_V58_SOURCE_DOCUMENT_PATH), md, "utf8");
console.log(`Wrote ${PRIMAL_V58_SOURCE_DOCUMENT_PATH} (${md.length} chars)`);