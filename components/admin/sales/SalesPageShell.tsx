import type { ReactNode } from "react";
import { SalesWorkspaceSubnav } from "./SalesWorkspaceSubnav";

export function SalesPageShell({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <div className="kxd-sales-page-shell kxd-os-page">
      <header className="kxd-sales-page-shell__header">
        <p className="kxd-sales-page-shell__eyebrow">Sales</p>
        <h1 className="kxd-sales-page-shell__title">{title}</h1>
        {lead ? <p className="kxd-sales-page-shell__lead">{lead}</p> : null}
        <SalesWorkspaceSubnav />
      </header>
      <div className="kxd-sales-page-shell__body">{children}</div>
    </div>
  );
}