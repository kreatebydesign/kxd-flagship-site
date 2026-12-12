import { salesIntelligenceVerifyEmail } from "./isolated-env";

export function isSalesIntelligenceLocalDevEnvironment(): boolean {
  return process.env.KXD_SALES_DEV_ISOLATED === "1";
}

export function getLocalDevAuthPublicHint() {
  const enabled = isSalesIntelligenceLocalDevEnvironment();
  return {
    enabled,
    founderDevEmail: salesIntelligenceVerifyEmail("founder"),
    credentialsFilePath:
      process.env.KXD_SALES_DEV_CREDENTIALS_PATH?.trim() ||
      "/tmp/kxd-sales-intelligence-dev-credentials.json",
    reviewHubPath: "/admin/operations/staff/oversight/workspace-review",
    databaseLabel: "Isolated SQLite (sales intelligence worktree only)",
  };
}