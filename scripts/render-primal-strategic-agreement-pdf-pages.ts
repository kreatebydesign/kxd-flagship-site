/**
 * Renders each PDF page to PNG for visual QA (requires Ghostscript `gs`).
 */
import { execSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const pdf =
  process.argv[2] ??
  join(
    process.cwd(),
    "storage/qa-screenshots/primal-strategic-agreement/primal-strategic-agreement-v5.2-final-founder-review.pdf",
  );
const outDir =
  process.argv[3] ??
  join(process.cwd(), "storage/qa-screenshots/primal-strategic-agreement/v5.2-page-renders");

if (!existsSync(pdf)) {
  console.error(`PDF not found: ${pdf}`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
const pattern = join(outDir, "page-%02d.png");

try {
  execSync(
    `gs -dNOPAUSE -dBATCH -sDEVICE=png16m -r150 -dUseCropBox -sOutputFile='${pattern}' '${pdf}'`,
    { stdio: "inherit" },
  );
} catch {
  console.error("Ghostscript (gs) is required for page renders. Install via: brew install ghostscript");
  process.exit(1);
}

console.log(`Rendered pages to ${outDir}`);