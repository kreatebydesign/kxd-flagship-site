import "server-only";

import { isFlagshipDevPreviewEnabled } from "@/lib/design-system/flagship-preview";
import { FLAGSHIP_PREVIEW_COOKIE } from "@/lib/design-system/flagship-routes";
import { isFlagshipExperienceActive } from "@/lib/design-system/flagship-experience-active";
import { FLAGSHIP_CLASSIC_PREVIEW_COOKIE } from "@/lib/design-system/flagship-routes";

const FLAGSHIP_CLASS = "kxd-flagship-experience";

/**
 * Applies Flagship document class before first paint (SSR class + cookie/isolated default).
 */
export async function FlagshipPreviewBootScript() {
  const serverOn = await isFlagshipExperienceActive();
  const isolatedDefault = isFlagshipDevPreviewEnabled();

  const cookie = FLAGSHIP_PREVIEW_COOKIE;
  const cls = FLAGSHIP_CLASS;
  const classic = FLAGSHIP_CLASSIC_PREVIEW_COOKIE;
  const serverLiteral = serverOn ? "true" : "false";
  const isolatedLiteral = isolatedDefault ? "true" : "false";

  return (
    <script
      id="kxd-flagship-preview-boot"
      dangerouslySetInnerHTML={{
        __html: `(function(){try{var c="${cls}";var n="${cookie}";var classic="${classic}";var isolatedDefault=${isolatedLiteral};var serverOn=${serverLiteral};function val(name){var parts=document.cookie.split(";");for(var i=0;i<parts.length;i++){var p=parts[i].trim();if(p.indexOf(name+"=")===0)return p.slice(name.length+1);}return null;}var on=serverOn;if(isolatedDefault){if(val(classic)==="1")on=false;else if(val(n)==="0")on=false;else if(val(n)==="1")on=true;else on=true;}if(on)document.documentElement.classList.add(c);else document.documentElement.classList.remove(c);}catch(e){}})();`,
      }}
    />
  );
}