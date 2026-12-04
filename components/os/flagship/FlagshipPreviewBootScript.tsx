import { FLAGSHIP_PREVIEW_COOKIE } from "@/lib/design-system/flagship-routes";

const FLAGSHIP_CLASS = "kxd-flagship-experience";

/**
 * Applies Flagship document class before first paint when preview cookie is set.
 */
export function FlagshipPreviewBootScript() {
  const cookie = FLAGSHIP_PREVIEW_COOKIE;
  const cls = FLAGSHIP_CLASS;
  return (
    <script
      id="kxd-flagship-preview-boot"
      dangerouslySetInnerHTML={{
        __html: `(function(){try{var n="${cookie}";var c="${cls}";var on=document.cookie.split(";").some(function(p){return p.trim()===n+"=1";});if(on){document.documentElement.classList.add(c);}}catch(e){}})();`,
      }}
    />
  );
}