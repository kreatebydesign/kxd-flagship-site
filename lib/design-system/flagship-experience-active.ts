import "server-only";

import { cookies } from "next/headers";
import { isFlagshipDevPreviewEnabled } from "./flagship-preview";
import {
  FLAGSHIP_CLASSIC_PREVIEW_COOKIE,
  FLAGSHIP_PREVIEW_COOKIE,
} from "./flagship-routes";

/**
 * Whether Flagship semantic tokens and shells should be active for this request.
 * Isolated dev: on by default (no cookie required). Production: off unless preview cookie (dev-only API).
 */
export async function isFlagshipExperienceActive(): Promise<boolean> {
  const jar = await cookies();
  const preview = jar.get(FLAGSHIP_PREVIEW_COOKIE)?.value;
  if (preview === "0") return false;
  if (preview === "1") return true;

  if (!isFlagshipDevPreviewEnabled()) return false;

  if (jar.get(FLAGSHIP_CLASSIC_PREVIEW_COOKIE)?.value === "1") return false;

  return true;
}

export async function flagshipExperienceHtmlClass(): Promise<string | undefined> {
  return (await isFlagshipExperienceActive()) ? "kxd-flagship-experience" : undefined;
}