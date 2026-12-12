import type { DiscoveryQualificationTier } from "./types";

export function qualifyDiscoveryCandidate(input: {
  companyName: string;
  hasEmail: boolean;
  hasWebsite: boolean;
  serviceSignals: string[];
  buyingSignals?: string | null;
  auditScore?: number | null;
}): {
  tier: DiscoveryQualificationTier;
  reason: string;
  recommendedServices: string[];
} {
  const services = new Set<string>();
  const blob = input.serviceSignals.join(" ").toLowerCase();

  const serviceRules: Array<{ key: string; label: string; tokens: string[] }> = [
    { key: "web", label: "Website & experience design", tokens: ["website", "web", "ux", "redesign"] },
    { key: "brand", label: "Brand & creative systems", tokens: ["brand", "creative", "identity"] },
    { key: "portal", label: "Client portal & workspace", tokens: ["portal", "workspace", "crm"] },
    { key: "growth", label: "Growth & acquisition", tokens: ["growth", "lead", "seo", "marketing"] },
    { key: "automation", label: "Operations & automation", tokens: ["automation", "workflow", "operations"] },
    { key: "hospitality", label: "Hospitality experience", tokens: ["hospitality", "restaurant", "venue"] },
    { key: "automotive", label: "Automotive & performance", tokens: ["automotive", "motorsport", "dealer"] },
    { key: "signature", label: "Signature program", tokens: ["signature", "enterprise", "platform"] },
  ];

  for (const rule of serviceRules) {
    if (rule.tokens.some((token) => blob.includes(token))) {
      services.add(rule.label);
    }
  }
  if (services.size === 0) {
    services.add("Website & experience design");
    services.add("Brand & creative systems");
  }

  let score = 0;
  if (input.hasEmail) score += 2;
  if (input.hasWebsite) score += 2;
  if (input.buyingSignals?.trim()) score += 2;
  if (input.auditScore != null && input.auditScore < 75) score += 1;

  const tier: DiscoveryQualificationTier =
    score >= 5 ? "high" : score >= 3 ? "medium" : "low";

  const reason = [
    input.hasEmail ? "Verified contact email present." : "Contact email missing.",
    input.hasWebsite ? "Business website identified." : "No website on record.",
    input.buyingSignals?.trim()
      ? `Buying signals: ${input.buyingSignals.trim()}`
      : null,
    input.auditScore != null ? `Website audit score ${input.auditScore}.` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return { tier, reason, recommendedServices: [...services] };
}