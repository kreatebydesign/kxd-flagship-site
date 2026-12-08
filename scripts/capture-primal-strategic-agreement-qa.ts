/**
 * Visual QA — static fixture + Playwright desktop/mobile captures.
 *   npx tsx scripts/capture-primal-strategic-agreement-qa.ts
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";
import { buildPrimalStrategicAgreementV4Package } from "../lib/strategic-master-agreement/primal-v4-draft";
import { composeStrategicMasterAgreementBody } from "../lib/strategic-master-agreement/compose-body";
import { resolveStrategicMasterAgreementClientFacingBody } from "../lib/strategic-master-agreement/resolve-client-facing";

async function main() {
  const pkg = buildPrimalStrategicAgreementV4Package();
  const body = resolveStrategicMasterAgreementClientFacingBody({
    body: composeStrategicMasterAgreementBody(pkg),
    legalProvisions: { strategicMasterAgreement: pkg },
  });

  const outDir = join(process.cwd(), "storage/qa-screenshots/primal-strategic-agreement");
  mkdirSync(outDir, { recursive: true });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Primal Strategic Agreement v4 QA</title>
  <link rel="stylesheet" href="/design-system/agreement/kxd-agreement-document.css" />
  <style>
    body { margin: 0; background: #0a0a0a; color: #f4efe6; font-family: system-ui, sans-serif; }
    .wrap { max-width: 52rem; margin: 0 auto; padding: 1.25rem 1rem 2rem; }
    .banner { font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: #c2aa72; border: 1px solid rgba(194,170,114,.28); padding: 0.5rem 0.65rem; margin-bottom: 1rem; }
    .kxd-agreement-doc-card { max-width: 100%; }
  </style>
</head>
<body>
  <div class="wrap">
    <p class="banner">Internal review draft v${pkg.agreementVersion} — QA fixture</p>
    <div class="kxd-agreement-doc-card kxd-agreement-doc-island">
      <div class="kxd-agreement-doc">
        <header class="kxd-agreement-doc__masthead">
          <img src="/migrated-assets/brand/kxd-logo-transparent.png" alt="" width="72" height="68" class="kxd-agreement-doc__logo" />
          <p class="kxd-agreement-doc__eyebrow">Strategic agreement</p>
        </header>
        <pre style="white-space: pre-wrap; font-family: Georgia, serif; font-size: 14px; line-height: 1.55; color: #2c2824; background: #f7f3eb; padding: 1rem; margin: 0;">${body
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")}</pre>
      </div>
    </div>
  </div>
</body>
</html>`;

  const fixturePath = join(outDir, "fixture.html");
  writeFileSync(fixturePath, html);

  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(`file://${fixturePath}`);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: join(outDir, "desktop-1440.png"), fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: join(outDir, "mobile-390.png"), fullPage: true });

  await browser.close();
  console.log(`Wrote QA captures to ${outDir}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});