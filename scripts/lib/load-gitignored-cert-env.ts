import fs from "node:fs";
import path from "node:path";

const DEFAULT_REL = ".credentials/kxd-sales-staging-cert.env";

/**
 * Load KEY=VALUE lines from a gitignored cert env file (no logging of values).
 */
function resolveCertEnvPath(root: string, rel: string): string {
  if (path.isAbsolute(rel)) return rel;
  const local = path.join(root, rel);
  if (fs.existsSync(local)) return local;
  const shared = path.join(root, "../../.credentials/kxd-sales-staging-cert.env");
  if (fs.existsSync(shared)) return shared;
  return local;
}

export function loadGitignoredCertEnv(
  root = process.cwd(),
  rel = process.env.KXD_CERT_ENV_FILE?.trim() || DEFAULT_REL,
): Record<string, string> {
  const abs = resolveCertEnvPath(root, rel);
  if (!fs.existsSync(abs)) return {};
  const out: Record<string, string> = {};
  const raw = fs.readFileSync(abs, "utf8");
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (key) out[key] = value;
  }
  return out;
}

export function mergeCertEnvIntoProcess(
  root = process.cwd(),
): { loaded: boolean; path: string } {
  const rel = process.env.KXD_CERT_ENV_FILE?.trim() || DEFAULT_REL;
  const abs = resolveCertEnvPath(root, rel);
  const vars = loadGitignoredCertEnv(root, rel);
  if (!Object.keys(vars).length) return { loaded: false, path: abs };
  for (const [k, v] of Object.entries(vars)) {
    if (process.env[k] === undefined || process.env[k] === "") {
      process.env[k] = v;
    }
  }
  return { loaded: true, path: abs };
}