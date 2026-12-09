import { existsSync } from "node:fs";
import { join } from "node:path";

export const PRIMAL_AGREEMENT_LOGO_RELATIVE_PATH =
  "public/migrated-assets/logos/primal.svg";

export function resolvePrimalAgreementLogoAsset(cwd: string = process.cwd()): {
  absolutePath: string;
  exists: boolean;
} {
  const absolutePath = join(cwd, PRIMAL_AGREEMENT_LOGO_RELATIVE_PATH);
  return { absolutePath, exists: existsSync(absolutePath) };
}