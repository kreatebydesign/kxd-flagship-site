/**
 * Writes docs/generated/admin-route-inventory.json from app/admin tree.
 */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = path.join(process.cwd(), "app/admin");
const raw = execSync(`find "${ROOT}" -name page.tsx`, { encoding: "utf8" });
const paths = raw
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((file) => {
    const rel = path.relative(ROOT, file).replace(/\/page\.tsx$/, "");
    const segments = rel.split(path.sep).filter((s) => s && !s.startsWith("("));
    return "/admin/" + segments.join("/");
  })
  .sort();

const outDir = path.join(process.cwd(), "docs/generated");
fs.mkdirSync(outDir, { recursive: true });
const out = path.join(outDir, "admin-route-inventory.json");
fs.writeFileSync(
  out,
  JSON.stringify({ generatedAt: new Date().toISOString(), count: paths.length, paths }, null, 2),
);
console.log(`Wrote ${paths.length} routes to ${out}`);