import "server-only";

import { isFlagshipDevPreviewEnabled, isFlagshipExperienceRequested } from "./flagship-preview";
import { isFlagshipExperienceActive } from "./flagship-experience-active";
import { isProductExperienceActive } from "./product-experience-active";

export async function shouldRenderStaffSalesFlagship(experience?: string | null): Promise<boolean> {
  if (await isProductExperienceActive()) return false;
  if (!isFlagshipDevPreviewEnabled()) return false;
  if (isFlagshipExperienceRequested(experience ?? undefined)) return true;
  return isFlagshipExperienceActive();
}