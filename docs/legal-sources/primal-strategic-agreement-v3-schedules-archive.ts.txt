import type { StrategicAgreementSchedule } from "./types";

const PLACEHOLDER_LEAD =
  "Placeholder schedule. Approved legal counsel text will replace this section before signature. This draft does not create binding obligations.";

export function buildPrimalV3SchedulePlaceholders(): StrategicAgreementSchedule[] {
  return [
    {
      id: "A",
      title: "Ongoing Strategic Services",
      sections: [
        {
          paragraphs: [PLACEHOLDER_LEAD],
          bullets: [
            "Strategic advisory and partnership services for Primal Motorsports operations.",
            "Scope boundaries between strategic services and software entitlements.",
          ],
        },
      ],
    },
    {
      id: "B",
      title: "Development Allocation & Deliverables",
      sections: [
        {
          paragraphs: [PLACEHOLDER_LEAD],
          bullets: [
            "Initial six-month engineering allocation (up to 120 hours, pending reconciliation).",
            "Deliverable acceptance and change-control references.",
          ],
        },
      ],
    },
    {
      id: "C",
      title: "Intellectual Property & Commercialization",
      sections: [
        {
          paragraphs: [PLACEHOLDER_LEAD],
          bullets: [
            "KXD retention of reusable architecture, components, and generalized improvements.",
            "Primal retention of business data, branding, and client-owned deliverables.",
          ],
        },
      ],
    },
    {
      id: "D",
      title: "Software Licensing & Product Entitlements",
      sections: [
        {
          paragraphs: [PLACEHOLDER_LEAD],
          bullets: [
            "Foundational access versus advanced modules.",
            "Location and expansion entitlements not automatically unlimited.",
          ],
        },
      ],
    },
    {
      id: "E",
      title: "Security, Financial Operations & Risk Allocation",
      sections: [
        {
          paragraphs: [PLACEHOLDER_LEAD],
          bullets: [
            "Operational security expectations and financial responsibility allocation.",
          ],
        },
      ],
    },
    {
      id: "F",
      title: "Commercial Terms & Partnership Accommodations",
      sections: [
        {
          paragraphs: [PLACEHOLDER_LEAD],
          bullets: [
            "Proposed invoice accommodations pending execution and accounting reconciliation.",
            "Google Ads management during the initial annual term within authorized scope.",
          ],
        },
      ],
    },
    {
      id: "G",
      title: "P1 Florida & Future Business Expansion",
      sections: [
        {
          paragraphs: [PLACEHOLDER_LEAD],
          bullets: [
            "P1 West Palm Beach area recorded as a planned expansion opportunity only.",
            "Future location addenda for implementation, entitlements, and recurring services.",
          ],
        },
      ],
    },
  ];
}