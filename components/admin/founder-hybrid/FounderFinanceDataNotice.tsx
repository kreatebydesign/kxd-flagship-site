import { FOUNDER_HYBRID_SHELL_ENABLED } from "@/lib/admin/founder-hybrid/flags";

/**
 * Finance surfaces — distinguish tracked client fields from verified commercial ledger.
 * Presentation only; does not change calculations.
 */
export function FounderFinanceDataNotice({
  trackedNote,
  verifiedNote,
}: {
  trackedNote?: string;
  verifiedNote?: string;
}) {
  if (!FOUNDER_HYBRID_SHELL_ENABLED) return null;

  return (
    <aside className="kxd-founder-finance-notice" role="note">
      <p className="kxd-founder-finance-notice__title">How to read these numbers</p>
      <ul className="kxd-founder-finance-notice__list">
        <li>
          <strong>Tracked MRR</strong> comes from client retainer fields in the studio database.
          {trackedNote ? ` ${trackedNote}` : " It is useful for portfolio signal, not contractual proof."}
        </li>
        <li>
          <strong>Verified MRR</strong> comes from commercial agreements and the Money Moves ledger.
          {verifiedNote ? ` ${verifiedNote}` : " When the two differ, trust verification status, not implied reconciliation."}
        </li>
        <li>
          Local QA fixtures may show test retainers (for example legacy amounts that disagree with a strategic
          agreement). Treat screenshots as layout certification unless values are operationally confirmed.
        </li>
      </ul>
    </aside>
  );
}