"use client";

import { useCallback, useEffect, useState } from "react";
import { OperatorNavLink } from "@/components/admin/operations/shared/OperatorNavLink";
import {
  EXECUTIVE_STATUS_LABEL,
  fmtExecutiveMoney,
} from "@/lib/executive-client-profile";
import { fmtWorkspaceDate } from "@/lib/executive-client-workspace/theme";
import type { ClientWorkspaceBundle } from "@/lib/client-command/workspace-types";
import {
  COMMAND_WORKSPACE_TABS,
  commandWorkspaceHref,
  resolveWorkspaceTab,
  type CommandWorkspaceTabId,
} from "@/lib/client-command/tabs";
import type { CommercialSectionId } from "@/lib/client-command/commercial/types";
import { resolveCommercialSection } from "@/lib/client-command/commercial/sections";
import { CommandWorkspaceTabPanel } from "./CommandWorkspaceTabPanel";
import { PortalPreviewQuickAction } from "./PortalPreviewQuickAction";
import { groupWorkspaceQuickActions } from "@/lib/client-command/workspace-action-groups";

function readWorkspaceLocation(href: string): {
  tab: CommandWorkspaceTabId;
  commercialSection: CommercialSectionId;
} {
  const url = new URL(href, "https://kxd.local");
  const resolved = resolveWorkspaceTab(url.searchParams.get("tab") ?? undefined);
  const commercialSection =
    resolved.tab === "commercial"
      ? resolveCommercialSection(url.searchParams.get("section") ?? resolved.commercialSection)
      : "overview";
  return { tab: resolved.tab, commercialSection };
}

export function ClientCommandWorkspace({
  data,
  activeTab,
  commercialSection = "overview",
}: {
  data: ClientWorkspaceBundle;
  activeTab: CommandWorkspaceTabId;
  commercialSection?: CommercialSectionId;
}) {
  const { header } = data;
  const [tab, setTab] = useState(activeTab);
  const [section, setSection] = useState(commercialSection);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setTab(activeTab);
      setSection(commercialSection);
    });
    return () => {
      cancelled = true;
    };
  }, [activeTab, commercialSection]);

  useEffect(() => {
    const onPop = () => {
      const next = readWorkspaceLocation(window.location.href);
      setTab(next.tab);
      setSection(next.commercialSection);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const softNavigate = useCallback(
    (href: string) => {
      const url = new URL(href, window.location.href);
      if (url.pathname !== `/admin/operations/client-command/${data.clientId}`) {
        return false;
      }
      const next = readWorkspaceLocation(url.pathname + url.search);
      window.history.replaceState(window.history.state, "", url.pathname + url.search);
      setTab(next.tab);
      setSection(next.commercialSection);
      return true;
    },
    [data.clientId],
  );

  const statusLabel = header.relationshipStatus
    ? EXECUTIVE_STATUS_LABEL[header.relationshipStatus as keyof typeof EXECUTIVE_STATUS_LABEL] ??
      header.relationshipStatus.replace(/-/g, " ")
    : header.status;

  const actionGroups = groupWorkspaceQuickActions(data.workspaceQuickActions);

  return (
    <div className="kxd-os-command-workspace kxd-os-command-workspace--founder">
      <header className="kxd-os-command-workspace__header">
        <div className="kxd-os-command-workspace__header-main">
          <OperatorNavLink href="/admin/operations/client-command" className="kxd-os-command-workspace__back">
            ← All clients
          </OperatorNavLink>

          <div className="kxd-os-command-workspace__identity">
            {header.logoUrl ? (
              // Client logos are arbitrary remote URLs; next/image domain allowlist is not used here.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={header.logoUrl}
                alt=""
                className="kxd-os-command-workspace__logo"
              />
            ) : (
              <div className="kxd-os-command-workspace__logo kxd-os-command-workspace__logo--placeholder">
                {header.companyName.slice(0, 1)}
              </div>
            )}
            <div>
              <h1 className="kxd-os-command-workspace__title">{header.companyName}</h1>
              <p className="kxd-os-command-workspace__subtitle">
                {header.primaryContact ?? "No primary contact"}
                {header.website ? ` · ${header.website}` : ""}
              </p>
            </div>
          </div>

          <div className="kxd-os-command-workspace__metrics">
            <div className="kxd-os-command-workspace__metric">
              <span className="kxd-os-command-workspace__metric-value">{statusLabel}</span>
              <span className="kxd-os-command-workspace__metric-label">Status</span>
            </div>
            <div className="kxd-os-command-workspace__metric">
              <span className="kxd-os-command-workspace__metric-value">
                {header.healthScore != null ? `${header.healthScore}` : "—"}
              </span>
              <span className="kxd-os-command-workspace__metric-label">Health</span>
            </div>
            <div className="kxd-os-command-workspace__metric">
              <span className="kxd-os-command-workspace__metric-value">
                {fmtExecutiveMoney(header.monthlyRevenue)}
              </span>
              <span className="kxd-os-command-workspace__metric-label">Monthly</span>
            </div>
            <div className="kxd-os-command-workspace__metric">
              <span className="kxd-os-command-workspace__metric-value">
                {fmtExecutiveMoney(header.lifetimeRevenue)}
              </span>
              <span className="kxd-os-command-workspace__metric-label">Lifetime</span>
            </div>
            <div className="kxd-os-command-workspace__metric">
              <span className="kxd-os-command-workspace__metric-value">
                {header.clientSince ? fmtWorkspaceDate(header.clientSince) : "—"}
              </span>
              <span className="kxd-os-command-workspace__metric-label">Client since</span>
            </div>
          </div>
        </div>

        {data.communications.hasStaleUnresolved ? (
          <p className="kxd-os-comm-stale-banner kxd-os-comm-stale-banner--header">
            Unresolved communications older than 7 days — open Communications to follow up.
          </p>
        ) : null}

        <div className="kxd-os-command-workspace__actions">
          <p className="kxd-os-command-workspace__actions-label">Command surface</p>
          <div className="kxd-os-command-workspace__action-groups">
            {actionGroups.map(({ group, actions }) => (
              <section
                key={group.id}
                className={`kxd-os-command-workspace__action-group${
                  group.emphasis === "primary"
                    ? " kxd-os-command-workspace__action-group--primary"
                    : ""
                }`}
                aria-label={group.label}
              >
                <h2 className="kxd-os-command-workspace__action-group-label">{group.label}</h2>
                <div className="kxd-os-command-workspace__action-group-list">
                  {actions.map((action) =>
                    action.action === "portal-preview-start" ? (
                      <PortalPreviewQuickAction
                        key={action.id}
                        clientId={data.clientId}
                        label={action.label}
                      />
                    ) : (
                      <OperatorNavLink
                        key={action.id}
                        href={action.href}
                        className="kxd-os-command-workspace__action"
                        target={action.external ? "_blank" : undefined}
                        rel={action.external ? "noreferrer" : undefined}
                      >
                        {action.label}
                      </OperatorNavLink>
                    ),
                  )}
                </div>
              </section>
            ))}
          </div>
        </div>
      </header>

      <div className="kxd-os-command-workspace__body">
        <nav className="kxd-os-command-workspace__nav" aria-label="Client workspace">
          {COMMAND_WORKSPACE_TABS.map((item) => {
            const badge =
              item.id === "emails" && data.communications.needsReplyCount > 0
                ? data.communications.needsReplyCount
                : item.id === "work" && data.workBoard && data.workBoard.stats.openCount > 0
                  ? data.workBoard.stats.openCount
                : item.id === "actions" && data.actions.openCount > 0
                  ? data.actions.openCount
                  : item.id === "commercial" && data.proposals.pendingFollowUpCount > 0
                    ? data.proposals.pendingFollowUpCount
                    : null;
            return (
              <OperatorNavLink
                key={item.id}
                href={commandWorkspaceHref(data.clientId, item.id)}
                className={`kxd-os-command-workspace__nav-item${
                  tab === item.id ? " kxd-os-command-workspace__nav-item--active" : ""
                }`}
                onSoftNavigate={softNavigate}
              >
                {item.label}
                {badge != null ? (
                  <span className="kxd-os-command-workspace__nav-badge">{badge}</span>
                ) : null}
              </OperatorNavLink>
            );
          })}
        </nav>

        <main className="kxd-os-command-workspace__content">
          <CommandWorkspaceTabPanel
            tab={tab}
            data={data}
            commercialSection={section}
            onSoftNavigate={softNavigate}
          />
        </main>
      </div>
    </div>
  );
}
