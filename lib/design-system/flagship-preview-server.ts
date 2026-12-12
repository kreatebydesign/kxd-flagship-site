import "server-only";

import { cookies } from "next/headers";
import { FLAGSHIP_PREVIEW_COOKIE } from "./flagship-routes";
import { isFlagshipDevPreviewEnabled } from "./flagship-preview";

export async function isFlagshipPreviewCookieActive(): Promise<boolean> {
  if (!isFlagshipDevPreviewEnabled()) return false;
  const jar = await cookies();
  return jar.get(FLAGSHIP_PREVIEW_COOKIE)?.value === "1";
}