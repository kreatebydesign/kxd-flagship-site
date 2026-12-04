import "server-only";

import { isFlagshipDevPreviewEnabled, isFlagshipExperienceRequested } from "./flagship-preview";
import { isFlagshipPreviewCookieActive } from "./flagship-preview-server";

export async function shouldRenderStaffSalesFlagship(experience?: string | null): Promise<boolean> {
  if (!isFlagshipDevPreviewEnabled()) return false;
  if (isFlagshipExperienceRequested(experience ?? undefined)) return true;
  return isFlagshipPreviewCookieActive();
}