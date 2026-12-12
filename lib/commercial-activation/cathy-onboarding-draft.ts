/**
 * Draft Cathy (CDS) onboarding configuration. Not activated for production.
 * Tyler Rethwill: preserve existing production account and compensation; do not create duplicates.
 */

export const CATHY_ONBOARDING_DRAFT = {
  role: "client_development_specialist" as const,
  displayNamePlaceholder: "Cathy Lunger",
  productionEmail: null as string | null,
  productionUserId: null as number | null,
  startDate: null as string | null,
  compensationStatus: "draft_not_active" as const,
  recognitionVsCompensation:
    "Scoreboard points (qualifiedMeetingBooked, qualifiedMeetingAttended, etc.) are nonfinancial recognition only. They do not create payroll liability. Monetary compensation follows separate founder-approved agreements and payroll activation.",
  meetingPointsPolicy:
    "Simulated bookings award zero meeting points. Test/live provider confirmed bookings may award qualifiedMeetingBooked only. qualifiedMeetingAttended requires explicit attended outcome, not automatic on book.",
  capabilitiesRequired: [
    "staff.sales.read",
    "staff.time.read",
  ],
  workspaceEntry: "/admin/operations/staff/sales",
  oversightReviewPath: "/admin/operations/staff/oversight/sales-compensation",
} as const;

export const TYLER_ACCOUNT_PRESERVATION = {
  instruction: "Use existing Tyler Rethwill user record and BDS role in production. Isolated dev uses sales-dev+bds@ synthetic user only.",
  duplicatePolicy: "Do not provision a second BDS account for Tyler.",
} as const;