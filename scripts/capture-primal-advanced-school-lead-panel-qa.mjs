/**
 * Visual QA — Primal Advanced School lead ops panel (labeled fixture, no DB).
 * Run: node scripts/capture-primal-advanced-school-lead-panel-qa.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const root = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(root, "..");
const outDir = path.join(projectRoot, "docs/screenshots/visual-review-20261128");

const leadCommandCss = fs.readFileSync(
  path.join(projectRoot, "components/ces/leads/lead-command.css"),
  "utf8",
);
const primalPortalCss = fs.readFileSync(
  path.join(projectRoot, "design-system/ces/styles/kxd-primal-portal.css"),
  "utf8",
);

const fixture = {
  contactName: "Jordan Riverside",
  programLine: "2-Day Advanced School",
  qaLabel: "QA FIXTURE — advanced-school-application · advapp_demo_qa01",
  reviewHref:
    "https://www.primalmotorsports.com/login?next=%2Fclient%2Fschool-applications%2Fadvapp_demo_qa01",
};

const panelHtml = `
  <section class="kxd-lead-panel kxd-lead-panel--primal-school-ops" aria-labelledby="primal-school-ops-title">
    <div class="kxd-lead-primal-school-ops">
      <div class="kxd-lead-primal-school-ops__head">
        <svg class="kxd-lead-primal-school-ops__icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M12 3 1 9l11 6 9-4.91V17h2V9L12 3zm0 14.5L5 13v2.5l7 3.5 7-3.5V13l-7 4.5z"/>
        </svg>
        <h2 id="primal-school-ops-title" class="kxd-lead-primal-school-ops__title">Advanced School Operations</h2>
      </div>
      <p class="kxd-lead-primal-school-ops__lead">Review qualifications, approve tuition and issue a secure payment request.</p>
      <a href="${fixture.reviewHref}" class="kxd-ces-btn kxd-ces-btn--primary kxd-lead-primal-school-ops__cta">
        Review application<span aria-hidden="true" class="kxd-lead-primal-school-ops__cta-arrow"> →</span>
      </a>
      <p class="kxd-lead-primal-school-ops__attribution">Powered by Primal OS</p>
    </div>
  </section>
`;

const pageShell = (content) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Primal Advanced School Lead Panel — QA</title>
<style>
${primalPortalCss}
${leadCommandCss}
body { margin: 0; font-family: var(--kxd-os-font-sans, system-ui); }
.kxd-qa-lead-shell { max-width: 52rem; margin: 0 auto; padding: 2rem 1.25rem 3rem; }
.kxd-qa-lead-label { font-size: 0.6875rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--kxd-os-text-faint); margin: 0 0 1rem; }
.kxd-qa-lead-crumb { font-size: 0.75rem; color: var(--kxd-os-text-faint); margin: 0 0 1.25rem; text-transform: uppercase; letter-spacing: 0.05em; }
.kxd-lead-summary { margin-bottom: 1.25rem; padding-bottom: 1.25rem; border-bottom: 1px solid var(--kxd-os-border-subtle); }
.kxd-lead-summary__top { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 0.75rem; margin-bottom: 0.75rem; }
.kxd-lead-summary__title { font-size: 1.75rem; font-weight: 600; margin: 0 0 0.35rem; letter-spacing: -0.02em; }
.kxd-lead-summary__interest { margin: 0; color: var(--kxd-os-text-muted); font-size: 0.9375rem; }
.kxd-ces-status { display: inline-flex; align-items: center; padding: 0.2rem 0.55rem; border-radius: 999px; font-size: 0.75rem; font-weight: 600; border: 1px solid transparent; }
</style>
</head>
<body>
<div class="kxd-ces-app" data-client-slug="primal-motorsports">
  <main class="kxd-qa-lead-shell kxd-lead-command">
    <p class="kxd-qa-lead-crumb">Client dashboard · Leads</p>
    <p class="kxd-qa-lead-label">${fixture.qaLabel}</p>
    <header class="kxd-lead-summary">
      <div class="kxd-lead-summary__top">
        <span class="kxd-ces-status kxd-ces-status--received kxd-lead-stage--awaiting-review">Awaiting review</span>
      </div>
      <h1 class="kxd-lead-summary__title">${fixture.contactName}</h1>
      <p class="kxd-lead-summary__interest">${fixture.programLine}</p>
    </header>
    ${content}
  </main>
</div>
</body>
</html>`;

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const htmlPath = path.join(outDir, "primal-advanced-school-lead-panel-qa-fixture.html");
  fs.writeFileSync(htmlPath, pageShell(panelHtml), "utf8");

  const browser = await chromium.launch({ headless: true });
  const shots = [
    { name: "primal-advanced-school-lead-panel-desktop-qa.png", width: 1440, height: 900 },
    { name: "primal-advanced-school-lead-panel-mobile-qa.png", width: 390, height: 844 },
  ];

  for (const shot of shots) {
    const page = await browser.newPage({ viewport: { width: shot.width, height: shot.height } });
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle" });
    await page.screenshot({
      path: path.join(outDir, shot.name),
      fullPage: false,
    });
    await page.close();
    console.log(`Wrote ${shot.name}`);
  }

  await browser.close();
  console.log(`QA fixtures in ${outDir}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});