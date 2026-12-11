import Link from "next/link";

type Props = {
  returnUrl: string;
};

export function PrimalManagementBridgeBar({ returnUrl }: Props) {
  return (
    <div className="primal-mgmt-bridge-bar" role="navigation" aria-label="Return to Primal management">
      <div className="primal-mgmt-bridge-bar__inner">
        <p className="primal-mgmt-bridge-bar__copy">
          You are in the client dashboard from Primal business management.
        </p>
        <Link href={returnUrl} className="primal-mgmt-bridge-bar__link">
          Return to management hub
        </Link>
      </div>
      <style>{`
        .primal-mgmt-bridge-bar {
          border-bottom: 1px solid rgba(15, 23, 42, 0.12);
          background: linear-gradient(90deg, #0f172a 0%, #1e293b 100%);
          color: #f8fafc;
        }
        .primal-mgmt-bridge-bar__inner {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          max-width: 72rem;
          margin: 0 auto;
          padding: 0.55rem 1rem;
        }
        .primal-mgmt-bridge-bar__copy {
          margin: 0;
          font-size: 0.82rem;
          opacity: 0.9;
        }
        .primal-mgmt-bridge-bar__link {
          font-size: 0.82rem;
          font-weight: 600;
          color: #93c5fd;
          text-decoration: none;
        }
        .primal-mgmt-bridge-bar__link:hover {
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
}