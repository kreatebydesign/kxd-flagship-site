import fs from "node:fs";
import path from "node:path";

/**
 * Resolve a file under node_modules from repo root or monorepo parent (git worktrees).
 */
export function resolveNodeModulesFile(relFromNodeModules: string, root = process.cwd()): string {
  const normalized = relFromNodeModules.replace(/^node_modules\//, "");
  const candidates = [
    path.join(root, "node_modules", normalized),
    path.join(root, "../../node_modules", normalized),
  ];
  for (const abs of candidates) {
    if (fs.existsSync(abs)) return abs;
  }
  throw new Error(`Missing node_modules file: ${normalized} (cwd=${root})`);
}