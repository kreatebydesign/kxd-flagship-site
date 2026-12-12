/**
 * Approved staff-facing knowledge (no founder pricing). AI layers must cite these modules.
 */

export type StaffKnowledgeModule = {
  id: string;
  title: string;
  summary: string;
  topics: string[];
};

export const STAFF_KNOWLEDGE_MODULES: StaffKnowledgeModule[] = [
  {
    id: "kxd-positioning",
    title: "How to describe Kreate by Design",
    summary:
      "Premium design, software, and operating systems for businesses that want calm authority and measurable growth.",
    topics: ["positioning", "outreach"],
  },
  {
    id: "sales-authority",
    title: "Sales authority boundaries",
    summary:
      "Introduce capabilities, qualify fit, and schedule discovery with Matt. Never quote prices, discounts, or contract terms.",
    topics: ["policy", "compliance"],
  },
  {
    id: "qualification",
    title: "Qualification guidance",
    summary:
      "Confirm decision-maker access, timeline, budget authority, and fit with KXD services before claiming a qualified meeting.",
    topics: ["qualification", "meetings"],
  },
];