/**
 * Flash-prevention boot script for authenticated KXD OS / portal html shells.
 * React 19 rejects raw `<script>` in client-rendered layout trees — use next/script.
 */
import Script from "next/script";
import { THEME_BOOT_SCRIPT } from "@/lib/shell/theme";

export function ThemeBootScript() {
  return (
    <Script
      id="kxd-theme-boot"
      strategy="beforeInteractive"
      dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }}
    />
  );
}

export { THEME_BOOT_SCRIPT };
