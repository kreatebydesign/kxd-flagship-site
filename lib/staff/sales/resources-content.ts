export type SalesResourceBlock = {
  title: string;
  body: string;
  drafts?: Array<{ label: string; text: string }>;
};

export const APPROVED_SALES_RESOURCES: SalesResourceBlock[] = [
  {
    title: "Company overview",
    body: "Kreate by Design builds premium websites, brand systems, SEO, content, paid media, and custom software connected to KXD OS for service businesses that care about craft and clarity.",
  },
  {
    title: "Premium branding and luxury web",
    body: "Lead with editorial design, performance, and calm user experience. We do not sell templates. We design for trust, speed, and conversion without noisy gimmicks.",
  },
  {
    title: "Custom software and automation",
    body: "When off-the-shelf tools create friction, KXD connects operations, client portals, and reporting into one coherent system.",
  },
  {
    title: "Conversation starters",
    body: "Ask what prompted the conversation now, what success looks like in 90 days, and who else is involved in the decision.",
    drafts: [
      {
        label: "Warm follow-up",
        text: "Hi [Name], thanks for taking a few minutes earlier. I noted [specific need]. Would it help if we scheduled a short discovery call with our founder to see if KXD is the right fit?",
      },
    ],
  },
  {
    title: "Qualification questions",
    body: "Confirm timeline, decision process, budget realism, and whether they need brand, web, marketing, or software first. Do not quote without founder review.",
  },
  {
    title: "Objection handling",
    body: "If price is a concern, clarify scope and phases. If timing is uncertain, offer a lightweight audit or roadmap conversation. Never discount without Matt.",
  },
  {
    title: "Meeting booking",
    body: "Use Meetings in your sales workspace to request founder discovery time. Simulation mode records the workflow without creating a live calendar event.",
  },
];