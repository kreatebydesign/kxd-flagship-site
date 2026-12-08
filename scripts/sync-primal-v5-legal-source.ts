/**
 * Writes docs/legal-sources/primal-strategic-agreement-v5.md from the v5 package composer.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { composeStrategicMasterAgreementBody } from "../lib/strategic-master-agreement/compose-body";
import { buildPrimalStrategicAgreementV5Package } from "../lib/strategic-master-agreement/primal-v5/primal-v5-draft";

const root = process.cwd();
const pkg = buildPrimalStrategicAgreementV5Package(root);
const body = composeStrategicMasterAgreementBody(pkg);
const md = [
  "# Master Strategic Services & Proprietary Technology Agreement",
  "KREATE BY DESIGN / PRIMAL MOTORSPORTS",
  "Version 5.1 | V5.1 final commercial review — not for execution",
  "",
  body,
].join("\n");
const out = join(root, "docs/legal-sources/primal-strategic-agreement-v5.md");
writeFileSync(out, md, "utf8");
console.log(`Wrote ${out} (${md.length} chars)`);