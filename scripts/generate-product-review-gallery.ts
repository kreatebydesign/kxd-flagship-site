/**
 * Local HTML review gallery from latest QA capture folders.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const BEFORE_DIR = path.join(ROOT, "storage/qa/product-staff-sales-before");
const QA_DIRS = [
  path.join(ROOT, "storage/qa/product-foundation-visual"),
  path.join(ROOT, "storage/qa/product-staff-visual"),
  path.join(ROOT, "storage/qa/product-client-portfolio-cert"),
];

function latestDir(parent: string): string | null {
  if (!fs.existsSync(parent)) return null;
  const dirs = fs
    .readdirSync(parent)
    .map((name) => path.join(parent, name))
    .filter((p) => fs.statSync(p).isDirectory())
    .sort();
  return dirs.length ? dirs[dirs.length - 1]! : null;
}

function main(): void {
  const sections: { title: string; dir: string; files: string[] }[] = [];
  if (fs.existsSync(BEFORE_DIR)) {
    const beforeFiles = fs.readdirSync(BEFORE_DIR).filter((f) => f.endsWith(".png")).sort();
    if (beforeFiles.length) {
      sections.push({
        title: "Staff Sales — before redesign (rejected)",
        dir: BEFORE_DIR,
        files: beforeFiles,
      });
    }
  }
  for (const parent of QA_DIRS) {
    const dir = latestDir(parent);
    if (!dir) continue;
    const files = fs.readdirSync(dir).filter((f) => f.endsWith(".png")).sort();
    sections.push({
      title: path.basename(path.dirname(dir)) + " / " + path.basename(dir),
      dir,
      files,
    });
  }

  const certReport = path.join(ROOT, "storage/qa/product-route-certification/latest-report.json");
  const certRun = path.join(ROOT, "storage/qa/product-route-certification/cert-run.json");
  let certHtml = "";
  if (fs.existsSync(certReport)) {
    const rep = JSON.parse(fs.readFileSync(certReport, "utf8")) as {
      summary: Record<string, unknown>;
    };
    certHtml += `<pre class="cert">${JSON.stringify(rep.summary, null, 2)}</pre>`;
  }
  if (fs.existsSync(certRun)) {
    const run = JSON.parse(fs.readFileSync(certRun, "utf8")) as {
      commit: string;
      pass: boolean;
      results: Array<{ name: string; ok: boolean }>;
    };
    certHtml += `<ul class="cert-list">${run.results
      .map((r) => `<li>${r.ok ? "✓" : "✗"} ${r.name}</li>`)
      .join("")}</ul><p>Cert bundle commit: <code>${run.commit}</code> · ${run.pass ? "PASS" : "FAIL"}</p>`;
  }

  const archDir = latestDir(path.join(ROOT, "storage/qa/product-route-certification"));
  if (archDir && archDir !== path.dirname(certReport)) {
    const archFiles = fs.readdirSync(archDir).filter((f) => f.endsWith(".png")).sort();
    if (archFiles.length) {
      sections.push({
        title: "Architecture family samples / " + path.basename(archDir),
        dir: archDir,
        files: archFiles,
      });
    }
  }

  const out = path.join(ROOT, "storage/qa/product-review-gallery/index.html");
  fs.mkdirSync(path.dirname(out), { recursive: true });

  const body = sections
    .map(
      (s) => `
    <section>
      <h2>${s.title}</h2>
      <div class="grid">
        ${s.files
          .map((f) => {
            const rel = path.relative(path.dirname(out), path.join(s.dir, f));
            return `<figure><img src="${rel}" alt="${f}" loading="lazy" /><figcaption>${f}</figcaption></figure>`;
          })
          .join("")}
      </div>
    </section>`,
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>KXD OS — Product visual review</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #f6f6f4; color: #18191b; margin: 0; padding: 2rem; }
    h1 { font-size: 1.5rem; }
    h2 { font-size: 1.125rem; margin-top: 2.5rem; border-bottom: 1px solid #e5e6e3; padding-bottom: 0.5rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; }
    figure { margin: 0; background: #fff; border: 1px solid #e5e6e3; border-radius: 10px; overflow: hidden; }
    img { width: 100%; height: auto; display: block; }
    figcaption { font-size: 0.75rem; padding: 0.5rem 0.75rem; color: #62666d; }
    .links { margin: 1rem 0 2rem; font-size: 0.875rem; }
    .links a { margin-right: 1rem; color: #62666d; }
    .cert { background: #fff; border: 1px solid #e5e6e3; padding: 1rem; font-size: 0.75rem; overflow: auto; }
    .cert-list { font-size: 0.875rem; }
  </style>
</head>
<body>
  <h1>KXD OS product visual review</h1>
  <p>Isolated dev: <strong>http://localhost:3001</strong>. Approved founder baseline: <code>storage/qa/product-foundation-visual/2026-12-04T07-21-06-192Z/</code></p>
  <div class="links">
    <a href="http://localhost:3001/admin/operations/today">Founder Today</a>
    <a href="http://localhost:3001/admin/sales">Sales</a>
    <a href="http://localhost:3001/admin/operations/staff">Staff Today</a>
    <a href="http://localhost:3001/admin/operations/staff/sales">Staff commercial</a>
    <a href="http://localhost:3001/admin/operations/staff/oversight/workspace-review">Workspace review</a>
    <a href="http://localhost:3001/portal/login">Portal login</a>
  </div>
  <section><h2>Certification status</h2>${certHtml || "<p>No cert report yet. Run npm run verify:product-certification.</p>"}</section>
  ${body}
</body>
</html>`;

  fs.writeFileSync(out, html);
  console.log(`Wrote ${out}`);
}

main();