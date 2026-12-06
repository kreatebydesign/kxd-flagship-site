import { PRIMAL_HISTORICAL_COMMITMENTS } from "@/lib/strategic-master-agreement/primal-v5/historical-commitments";
import {
  PRIMAL_V5_DEVELOPMENT_ALLOCATION_OPTIONS,
  formatPrimalV5ProfitabilityAssessment,
} from "@/lib/strategic-master-agreement/primal-v5/founder-assessments";
import { PRIMAL_STRIPE_RECONCILIATION } from "@/lib/strategic-master-agreement/primal-v5/stripe-reconciliation";
import { PRIMAL_TECHNOLOGY_MODULES } from "@/lib/strategic-master-agreement/primal-v5/technology-inventory";
import type { StrategicMasterAgreementPackage } from "@/lib/strategic-master-agreement/types";

function fmtUsd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export function PrimalStrategicFounderWorkspace(props: {
  pkg: StrategicMasterAgreementPackage;
}) {
  const { pkg } = props;
  if (!pkg.seedKey?.includes("primal-motorsports-master-strategic")) {
    return null;
  }

  const c = pkg.commercial;

  return (
    <section
      className="kxd-strategic-agreement__founder-workspace"
      aria-label="Primal founder reconciliation workspace"
    >
      <nav
        className="kxd-strategic-agreement__founder-tabs"
        aria-label="Founder reconciliation sections"
      >
        <a href="#primal-founder-commercial">Commercial</a>
        <a href="#primal-founder-technology">Technology</a>
        <a href="#primal-founder-history">Historical</a>
        <a href="#primal-founder-stripe">Stripe</a>
        <a href="#primal-founder-capacity">Capacity</a>
        <a href="#primal-founder-dev-hours">Dev hours</a>
        <a href="#primal-founder-versions">Versions</a>
      </nav>

      <div id="primal-founder-commercial" className="kxd-strategic-agreement__founder-card">
        <h3>Commercial terms</h3>
        <dl className="kxd-strategic-agreement__facts">
          <div>
            <dt>Annual commitment</dt>
            <dd>{fmtUsd(c.annualStrategicServicesUsd)}</dd>
          </div>
          <div>
            <dt>Term</dt>
            <dd>
              {c.termStartDate} → {c.termEndDate}
            </dd>
          </div>
          <div>
            <dt>Accommodation (conditional)</dt>
            <dd>{fmtUsd(c.combinedAccommodationUsd)}</dd>
          </div>
        </dl>
        <ul>
          {c.installments.map((row) => (
            <li key={row.label}>
              {row.label}: {fmtUsd(row.amountUsd)} — {row.paymentStatus}
              {row.stripeInvoiceNumber ? ` (${row.stripeInvoiceNumber})` : ""}
            </li>
          ))}
        </ul>
      </div>

      <div id="primal-founder-technology" className="kxd-strategic-agreement__founder-card">
        <h3>Technology inventory ({PRIMAL_TECHNOLOGY_MODULES.length} modules)</h3>
        <p className="kxd-strategic-agreement__founder-note">
          Founder-only audit. Client-facing summary is embedded in Schedule B of the agreement text.
        </p>
        <table className="kxd-strategic-agreement__founder-table">
          <thead>
            <tr>
              <th>Module</th>
              <th>Status</th>
              <th>Ownership</th>
            </tr>
          </thead>
          <tbody>
            {PRIMAL_TECHNOLOGY_MODULES.map((m) => (
              <tr key={m.id}>
                <td>{m.name}</td>
                <td>{m.status}</td>
                <td>{m.ownership}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div id="primal-founder-history" className="kxd-strategic-agreement__founder-card">
        <h3>Historical commitments</h3>
        <ul>
          {PRIMAL_HISTORICAL_COMMITMENTS.map((row) => (
            <li key={row.id}>
              <strong>[{row.evidenceKind}]</strong> {row.topic}: {row.founderAction}
            </li>
          ))}
        </ul>
      </div>

      <div id="primal-founder-stripe" className="kxd-strategic-agreement__founder-card">
        <h3>Stripe reconciliation</h3>
        <p className="kxd-strategic-agreement__founder-note">
          Independent live Stripe read-only verification — 2026-12-05. First installment Stripe-paid; not
          bank-reconciled in agreement text.
        </p>
        <ul>
          {PRIMAL_STRIPE_RECONCILIATION.map((row) => (
            <li key={row.reference}>
              {row.reference}: {fmtUsd(row.amountUsd)} — {row.verificationState}.{" "}
              {row.recommendedAction}
            </li>
          ))}
        </ul>
      </div>

      <div id="primal-founder-capacity" className="kxd-strategic-agreement__founder-card">
        <h3>Profitability and capacity</h3>
        <pre className="kxd-strategic-agreement__founder-pre">
          {formatPrimalV5ProfitabilityAssessment()}
        </pre>
      </div>

      <div id="primal-founder-dev-hours" className="kxd-strategic-agreement__founder-card">
        <h3>120-hour allocation — founder decision required</h3>
        <ul>
          {PRIMAL_V5_DEVELOPMENT_ALLOCATION_OPTIONS.map((opt) => (
            <li key={opt.id}>
              <strong>{opt.label}</strong>
              <br />
              {opt.secondPeriodNote}
              <br />
              <em>{opt.financialImplication}</em>
            </li>
          ))}
        </ul>
      </div>

      <div id="primal-founder-versions" className="kxd-strategic-agreement__founder-card">
        <h3>Document versions</h3>
        <p>Current package: v{pkg.agreementVersion} ({pkg.seedKey})</p>
        <ul>
          {(pkg.priorVersions ?? []).map((v) => (
            <li key={v.version}>
              v{v.version} — {v.status}: {v.archiveReference}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}