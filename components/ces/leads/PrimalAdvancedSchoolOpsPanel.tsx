import type { ClientInquiryRecord } from "@/lib/managed-client-leads/types";
import { resolvePrimalAdvancedSchoolReviewHref } from "@/lib/primal/advanced-school-lead";

function SchoolMortarboardIcon() {
  return (
    <svg
      className="kxd-lead-primal-school-ops__icon"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      aria-hidden
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M12 3 1 9l11 6 9-4.91V17h2V9L12 3zm0 14.5L5 13v2.5l7 3.5 7-3.5V13l-7 4.5z"
      />
    </svg>
  );
}

export function PrimalAdvancedSchoolOpsPanel({ inquiry }: { inquiry: ClientInquiryRecord }) {
  const reviewHref = resolvePrimalAdvancedSchoolReviewHref(inquiry);

  return (
    <section
      className="kxd-lead-panel kxd-lead-panel--primal-school-ops"
      aria-labelledby="primal-school-ops-title"
    >
      <div className="kxd-lead-primal-school-ops">
        <div className="kxd-lead-primal-school-ops__head">
          <SchoolMortarboardIcon />
          <h2 id="primal-school-ops-title" className="kxd-lead-primal-school-ops__title">
            Advanced School Operations
          </h2>
        </div>
        <p className="kxd-lead-primal-school-ops__lead">
          Review qualifications, approve tuition and issue a secure payment request.
        </p>
        <a
          href={reviewHref}
          target="_blank"
          rel="noopener noreferrer"
          className="kxd-ces-btn kxd-ces-btn--primary kxd-lead-primal-school-ops__cta"
        >
          Review application
          <span aria-hidden className="kxd-lead-primal-school-ops__cta-arrow">
            →
          </span>
        </a>
        <p className="kxd-lead-primal-school-ops__attribution">Powered by Primal OS</p>
      </div>
    </section>
  );
}