import type { ReactNode } from "react";
import Link from "next/link";
import { KxdPage } from "@/components/os";

export type FounderRecordBreadcrumb = {
  label: string;
  href?: string;
};

export function FounderRecordChrome(props: {
  backHref?: string | null;
  backLabel?: string;
  breadcrumbs?: FounderRecordBreadcrumb[];
  children: ReactNode;
}) {
  const crumbs =
    props.breadcrumbs ??
    (props.backHref && props.backLabel
      ? [{ label: props.backLabel.replace(/^←\s*/, ""), href: props.backHref }]
      : []);

  return (
    <KxdPage className="kxd-os-page kxd-os-record">
      <div className="kxd-os-record__inner">
        {crumbs.length > 0 ? (
          <nav aria-label="Breadcrumb">
            <ol className="kxd-os-breadcrumbs">
              {crumbs.map((crumb, index) => {
                const isLast = index === crumbs.length - 1;
                return (
                  <li key={`${crumb.label}-${index}`} className="kxd-os-breadcrumbs__item">
                    {isLast || !crumb.href ? (
                      <span className="kxd-os-breadcrumbs__current" aria-current="page">
                        {crumb.label}
                      </span>
                    ) : (
                      <Link href={crumb.href} className="kxd-os-breadcrumbs__link">
                        {crumb.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        ) : null}
        {props.children}
      </div>
    </KxdPage>
  );
}