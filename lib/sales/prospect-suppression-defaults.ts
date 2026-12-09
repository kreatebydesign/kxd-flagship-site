/**
 * Built-in prospect suppression patterns (founder-directed).
 * Merged with Payload `sales-prospect-suppressions` at evaluation time.
 * Does not mutate client records.
 */
export type BuiltinProspectSuppression = {
  id: string;
  label: string;
  reason: string;
  companyTokens: string[];
  slugs: string[];
  domains: string[];
  emails: string[];
};

/** Don Cusick former accounts — do not target for new-client acquisition. */
export const BUILTIN_PROSPECT_SUPPRESSIONS: readonly BuiltinProspectSuppression[] = [
  {
    id: "builtin-on-track-performance",
    label: "On Track Performance",
    reason: "Former Don Cusick account — excluded from new-client acquisition.",
    companyTokens: ["on track performance"],
    slugs: ["otp", "on-track-performance"],
    domains: [],
    emails: [],
  },
  {
    id: "builtin-otp-carts",
    label: "OTP Carts",
    reason: "Former Don Cusick account — excluded from new-client acquisition.",
    companyTokens: ["otp carts", "otp cart"],
    slugs: ["otp-carts"],
    domains: [],
    emails: [],
  },
  {
    id: "builtin-cusick-morgan-motorsports",
    label: "Cusick Morgan Motorsports",
    reason: "Former Don Cusick account — excluded from new-client acquisition.",
    companyTokens: ["cusick morgan motorsports"],
    slugs: ["cusick-morgan-motorsports"],
    domains: [],
    emails: [],
  },
  {
    id: "builtin-2475-townsgate",
    label: "2475 Townsgate",
    reason: "Former Don Cusick account — excluded from new-client acquisition.",
    companyTokens: ["2475 townsgate", "townsgate"],
    slugs: ["2475-townsgate"],
    domains: [],
    emails: [],
  },
] as const;