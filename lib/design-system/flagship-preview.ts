export const FLAGSHIP_EXPERIENCE_PARAM = "flagship";
export const FLAGSHIP_DESIGN_REVIEW_PATH = "/admin/operations/design-system/flagship-review";

export {
  FLAGSHIP_PREVIEW_COOKIE,
  FLAGSHIP_REVIEW_HUB_PATH,
  isFlagshipSupportedPath,
} from "./flagship-routes";

export function isFlagshipDevPreviewEnabled(): boolean {
  return (
    process.env.KXD_SALES_DEV_ISOLATED === "1" ||
    process.env.KXD_ELITE_EXPLORATION === "1"
  );
}

export function isFlagshipExperienceRequested(raw: string | undefined): boolean {
  return raw?.trim().toLowerCase() === FLAGSHIP_EXPERIENCE_PARAM;
}