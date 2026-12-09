import type { ReactNode } from "react";
import Link from "next/link";
import { KxdPage } from "@/components/os";

export function FounderRecordChrome(props: {
  backHref?: string | null;
  backLabel?: string;
  children: ReactNode;
}) {
  return (
    <KxdPage className="kxd-os-page kxd-os-record">
      <div className="kxd-os-record__inner">
        {props.backHref ? (
          <p className="kxd-os-record__back">
            <Link href={props.backHref} className="kxd-os-record__back-link">
              {props.backLabel ?? "← Back"}
            </Link>
          </p>
        ) : null}
        {props.children}
      </div>
    </KxdPage>
  );
}