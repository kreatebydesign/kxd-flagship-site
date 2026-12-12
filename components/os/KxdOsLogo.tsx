import Link from "next/link";
import { KxdLogo } from "@/components/ui/KxdLogo";
import { KXD_OS_HOME } from "@/lib/admin/os-home";

type KxdOsLogoProps = {
  className?: string;
  width?: number;
  height?: number;
};

/**
 * Authenticated KXD OS brand mark.
 * Always returns to Executive Home — never the public marketing site.
 */
export function KxdOsLogo({ className, width, height = 18 }: KxdOsLogoProps) {
  const execMark = height >= 20;
  return (
    <Link href={KXD_OS_HOME} className={className} aria-label="KXD OS">
      <KxdLogo
        width={width ?? Math.round(height * 1.4)}
        height={height}
        disableLink
        imageClassName={
          execMark ? "kxd-os-logo-mark kxd-os-logo-mark--exec" : "h-auto w-[3.5rem] object-contain"
        }
      />
    </Link>
  );
}
