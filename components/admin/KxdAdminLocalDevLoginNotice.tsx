import Link from "next/link";
import { getLocalDevAuthPublicHint } from "@/lib/sales-intelligence/dev/local-dev-auth";

/**
 * Shown only when KXD_SALES_DEV_ISOLATED=1. Explains why production email will not authenticate.
 */
export function KxdAdminLocalDevLoginNotice() {
  const hint = getLocalDevAuthPublicHint();
  if (!hint.enabled) return null;

  return (
    <aside
      className="kxd-admin-login__local-dev"
      style={{
        marginTop: "1.25rem",
        padding: "1rem",
        borderRadius: 8,
        border: "1px solid rgba(201, 162, 39, 0.45)",
        background: "rgba(201, 162, 39, 0.08)",
        maxWidth: 420,
        textAlign: "left",
      }}
      aria-label="Local development sign-in help"
    >
      <p className="kxd-os-meta" style={{ margin: 0, fontWeight: 600, color: "var(--theme-text)" }}>
        Local development only
      </p>
      <p className="kxd-os-meta" style={{ margin: "0.5rem 0 0", lineHeight: 1.5 }}>
        This server uses {hint.databaseLabel}. Your production sign-in (for example{" "}
        <code>matt@kreatebydesign.com</code>) is not in this database and will not work here.
      </p>
      <p className="kxd-os-meta" style={{ margin: "0.75rem 0 0", lineHeight: 1.5 }}>
        Use the seeded local founder account:
        <br />
        <code>{hint.founderDevEmail}</code>
      </p>
      <p className="kxd-os-meta" style={{ margin: "0.5rem 0 0", lineHeight: 1.5 }}>
        Password: open <code>{hint.credentialsFilePath}</code> on this Mac (not in git). If missing,
        run <code>npm run seed:sales-intelligence-dev</code> in the sales intelligence worktree.
      </p>
      <p className="kxd-os-meta" style={{ margin: "0.75rem 0 0" }}>
        After sign-in, open{" "}
        <Link href={hint.reviewHubPath} className="kxd-os-link-quiet">
          Sales visual review
        </Link>{" "}
        to preview Cathy and Tyler without signing in again.
      </p>
    </aside>
  );
}