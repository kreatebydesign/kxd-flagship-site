import type { CommandWorkspaceQuickAction } from "./workspace-types";

export type WorkspaceQuickActionGroup = {
  id: string;
  label: string;
  /** Primary groups surface first with stronger affordance */
  emphasis: "primary" | "default";
  actionIds: string[];
};

export const WORKSPACE_QUICK_ACTION_GROUPS: WorkspaceQuickActionGroup[] = [
  {
    id: "relationship",
    label: "Relationship",
    emphasis: "primary",
    actionIds: [
      "log-communication",
      "follow-up",
      "log-meeting",
      "email-client",
      "add-timeline-event",
    ],
  },
  {
    id: "execution",
    label: "Execution",
    emphasis: "primary",
    actionIds: ["new-task", "add-note"],
  },
  {
    id: "commercial",
    label: "Commercial",
    emphasis: "default",
    actionIds: ["create-invoice", "commercial-agreements"],
  },
  {
    id: "launch",
    label: "Launch & operations",
    emphasis: "default",
    actionIds: [
      "new-project",
      "upload-file",
      "manage-client-experience",
      "preview-portal",
      "manage-portal-access",
    ],
  },
];

export function groupWorkspaceQuickActions(
  actions: CommandWorkspaceQuickAction[],
): { group: WorkspaceQuickActionGroup; actions: CommandWorkspaceQuickAction[] }[] {
  const byId = new Map(actions.map((a) => [a.id, a]));
  const used = new Set<string>();

  const grouped = WORKSPACE_QUICK_ACTION_GROUPS.map((group) => {
    const resolved = group.actionIds
      .map((id) => byId.get(id))
      .filter((a): a is CommandWorkspaceQuickAction => Boolean(a));
    resolved.forEach((a) => used.add(a.id));
    return { group, actions: resolved };
  }).filter((g) => g.actions.length > 0);

  const overflow = actions.filter((a) => !used.has(a.id));
  if (overflow.length > 0) {
    grouped.push({
      group: {
        id: "more",
        label: "More",
        emphasis: "default",
        actionIds: overflow.map((a) => a.id),
      },
      actions: overflow,
    });
  }

  return grouped;
}