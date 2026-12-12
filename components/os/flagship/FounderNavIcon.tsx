import type { OperationsNavId } from "@/components/admin/operations/shared/operations-nav";

const STROKE = 1.65;

export function FounderNavIcon({ navId }: { navId: OperationsNavId }) {
  const common = {
    className: "kxd-founder-sidebar__nav-icon",
    width: 18,
    height: 18,
    viewBox: "0 0 18 18",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: STROKE,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (navId) {
    case "today":
      return (
        <svg {...common}>
          <circle cx="9" cy="9" r="5.5" />
          <path d="M9 5v4l2.5 1.5" />
        </svg>
      );
    case "work":
      return (
        <svg {...common}>
          <rect x="3.5" y="4.5" width="11" height="10" rx="1.2" />
          <path d="M6.5 4.5V3.5h5v1" />
          <path d="M6 9h6M6 11.5h4" />
        </svg>
      );
    case "clients":
      return (
        <svg {...common}>
          <path d="M3 14.5V7l6-3.5L15 7v7.5H3z" />
          <path d="M7 14.5v-4h4v4" />
        </svg>
      );
    case "sales-pipeline":
      return (
        <svg {...common}>
          <path d="M2.5 13.5L7 5l2.5 3.5L13 4l2.5 9.5H2.5z" />
        </svg>
      );
    case "accounts":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="12" height="9" rx="1" />
          <path d="M6 5V3.5h6V5M6 9h6" />
        </svg>
      );
    case "staff-payroll":
      return (
        <svg {...common}>
          <path d="M4 13.5V8h10v5.5H4z" />
          <path d="M6 8V6h6v2M9 10.5v3" />
        </svg>
      );
    case "staff":
      return (
        <svg {...common}>
          <circle cx="6" cy="6.5" r="2" />
          <circle cx="12" cy="6.5" r="2" />
          <path d="M3 14c0-2 1.8-3 3-3s3 1 3 3M9 14c0-2 1.8-3 3-3s3 1 3 3" />
        </svg>
      );
    case "intelligence":
      return (
        <svg {...common}>
          <path d="M3 14L7.5 4l2 4 1.5-2.5L15 14H3z" />
          <circle cx="13" cy="5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="9" cy="9" r="5.5" />
        </svg>
      );
  }
}