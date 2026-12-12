import "server-only";

import { cookies } from "next/headers";
import { isFlagshipDevPreviewEnabled } from "./flagship-preview";

/**
 * KXD signature product experience (Edition 1).
 * Canonical presentation for isolated dev and future rollout.
 * See docs/KXD-PRODUCT-DESIGN-STANDARD.md.
 */
export async function isProductExperienceActive(): Promise<boolean> {
  if (!isFlagshipDevPreviewEnabled()) return false;
  if (process.env.KXD_PRODUCT_EXPERIENCE_OFF === "1") return false;
  const jar = await cookies();
  if (jar.get("kxd_product_classic")?.value === "1") return false;
  return true;
}

export async function productExperienceHtmlClass(): Promise<string | undefined> {
  return (await isProductExperienceActive()) ? "kxd-product-experience" : undefined;
}

/** Product reset takes precedence over Flagship-dark in isolated dev. */
export async function resolveStudioExperienceHtmlClass(): Promise<string | undefined> {
  const product = await productExperienceHtmlClass();
  if (product) return product;
  const { flagshipExperienceHtmlClass } = await import("./flagship-experience-active");
  return flagshipExperienceHtmlClass();
}