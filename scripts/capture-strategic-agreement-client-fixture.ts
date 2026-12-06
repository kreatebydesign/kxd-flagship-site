/**
 * Static black-and-gold client reader fixture + Playwright screenshots (no admin login).
 *   npx tsx scripts/capture-strategic-agreement-client-fixture.ts
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";
import { buildPrimalStrategicAgreementV4Package } from "../lib/strategic-master-agreement/primal-v4-draft";
import {
  composeStrategicMasterPreamble,
  composeStrategicMasterAgreementBody,
} from "../lib/strategic-master-agreement/compose-body";
import { resolveStrategicMasterAgreementClientFacingBody } from "../lib/strategic-master-agreement/resolve-client-facing";

async function main() {
  const pkg = buildPrimalStrategicAgreementV4Package();
  const body =
    composeStrategicMasterPreamble(pkg) ||
    resolveStrategicMasterAgreementClientFacingBody({
      body: composeStrategicMasterAgreementBody(pkg),
      legalProvisions: { strategicMasterAgreement: pkg },
    });

  const outDir = join(process.cwd(), "storage/qa-screenshots/strategic-agreement-signing");
  mkdirSync(outDir, { recursive: true });

  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="stylesheet" href="../../../design-system/agreement/kxd-strategic-agreement-client.css" />
  <link rel="stylesheet" href="../../../design-system/agreement/kxd-agreement-document.css" />
  <title>Primal v4 client reader fixture</title>
</head>
<body>
  <div class="kxd-strat-client" id="root-desktop">
    <header class="kxd-strat-client__cover">
      <img src="../../../public/migrated-assets/brand/kxd-logo-transparent.png" alt="Kreate by Design" class="kxd-strat-client__logo" width="72" height="68" />
      <p class="kxd-strat-client__eyebrow">Strategic partnership agreement</p>
      <h1 class="kxd-strat-client__title">${esc(pkg.title)}</h1>
      <div class="kxd-strat-client__rule" aria-hidden></div>
      <div class="kxd-strat-client__parties">
        <span>Kreate by Design</span>
        <span>${esc(pkg.clientDisplayName)}</span>
      </div>
      <p class="kxd-strat-client__meta">Version ${esc(pkg.agreementVersion)} · ${esc(pkg.reviewStatusLabel)}</p>
    </header>
    <div class="kxd-strat-client__doc-wrap">
      <div class="kxd-strat-client__doc-inner">
        <article class="kxd-agreement-doc"><pre style="white-space:pre-wrap;font-family:Georgia,serif;font-size:14px;line-height:1.55;margin:0;color:#2c2824;">${esc(body.slice(0, 12000))}</pre></article>
      </div>
    </div>
    <div class="kxd-strat-client__sign-panel">
      <div class="kxd-strat-client__sign-block">
        <h3>${esc(pkg.clientDisplayName)}</h3>
        <p class="kxd-strat-client__meta">Signature block preview (signing disabled for Primal v4 draft).</p>
      </div>
    </div>
  </div>
</body>
</html>`;

  const fixturePath = join(outDir, "primal-v4-client-reader-fixture.html");
  writeFileSync(fixturePath, html);

  const browser = await chromium.launch();
  const desktop = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await desktop.goto(`file://${fixturePath}`);
  await desktop.screenshot({ path: join(outDir, "primal-v4-client-preview-desktop.png"), fullPage: true });
  await desktop.setViewportSize({ width: 390, height: 844 });
  await desktop.screenshot({ path: join(outDir, "primal-v4-client-preview-mobile.png"), fullPage: true });

  const signHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="stylesheet" href="../../../design-system/agreement/kxd-strategic-agreement-client.css" />
  <title>QA signing page fixture</title>
</head>
<body>
  <div class="kxd-strat-client">
    <header class="kxd-strat-client__cover">
      <img src="../../../public/migrated-assets/brand/kxd-logo-transparent.png" alt="" class="kxd-strat-client__logo" width="72" height="68" />
      <p class="kxd-strat-client__eyebrow">Strategic partnership agreement</p>
      <h1 class="kxd-strat-client__title">Quality Assurance Strategic Services Agreement</h1>
      <div class="kxd-strat-client__parties"><span>Kreate by Design</span><span>Northline Performance Group, LLC</span></div>
    </header>
    <div class="kxd-strat-client__sign-panel">
      <a class="kxd-strat-client__btn" href="#">Download agreement PDF</a>
      <form>
        <div class="kxd-strat-client__sign-block">
          <h3>Northline Performance Group, LLC</h3>
          <div class="kxd-strat-client__field"><label>Legal name</label><input value="Jordan Test Signer" readonly /></div>
          <div class="kxd-strat-client__field"><label>Legal entity</label><input value="Northline Performance Group, LLC with a deliberately long legal entity name for wrap" readonly /></div>
          <button type="button" class="kxd-strat-client__btn">Sign agreement</button>
        </div>
      </form>
    </div>
  </div>
</body>
</html>`;
  const signFixture = join(outDir, "qa-signing-page-fixture.html");
  writeFileSync(signFixture, signHtml);
  await desktop.setViewportSize({ width: 1280, height: 900 });
  await desktop.goto(`file://${signFixture}`);
  await desktop.screenshot({ path: join(outDir, "qa-signing-page-desktop.png"), fullPage: true });
  await desktop.setViewportSize({ width: 390, height: 844 });
  await desktop.screenshot({ path: join(outDir, "qa-signing-page-mobile.png"), fullPage: true });

  await browser.close();
  console.log("Wrote", join(outDir, "primal-v4-client-preview-desktop.png"));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});