export type CertificationStatus = "certified" | "conditional" | "pending" | "not_started";

export type SurfaceCertification = {
  id: string;
  label: string;
  path: string;
  audience: "founder" | "cathy" | "tyler" | "all";
  status: CertificationStatus;
  notes: string;
};

/** Engineering certification for isolated dev. Founder visual sign-off is separate. */
export function commercialSurfaceCertifications(meetingPrepLeadId?: number): SurfaceCertification[] {
  const meetingPrep = meetingPrepLeadId
    ? `/admin/sales/meeting-prep/${meetingPrepLeadId}`
    : "/admin/sales/meeting-prep/{leadId}";

  return [
    {
      id: "founder-today",
      label: "Founder Today",
      path: "/admin/operations/today",
      audience: "founder",
      status: "conditional",
      notes: "Flagship tokens active with preview. Founder visual sign-off pending.",
    },
    {
      id: "founder-sales",
      label: "Founder Sales command",
      path: "/admin/sales",
      audience: "founder",
      status: "conditional",
      notes: "Flagship commercial command. Classic pipeline remains via preview off.",
    },
    {
      id: "opportunity-radar",
      label: "Opportunity Radar",
      path: "/admin/sales/discover",
      audience: "founder",
      status: "conditional",
      notes: "Manual intake queue certified. Paid providers off.",
    },
    {
      id: "lead-management",
      label: "Lead management",
      path: "/admin/sales/leads",
      audience: "founder",
      status: "conditional",
      notes: "Certified classic UI. Flagship shell inherits preview tokens on page chrome.",
    },
    {
      id: "meeting-prep",
      label: "Founder meeting preparation",
      path: meetingPrep,
      audience: "founder",
      status: "certified",
      notes: "Deterministic brief + cheat sheet. Verified vs assumptions labeled.",
    },
    {
      id: "cathy-overview",
      label: "Cathy · overview",
      path: "/admin/operations/staff/sales",
      audience: "cathy",
      status: "conditional",
      notes: "Flagship workspace with relationships, priorities, resources.",
    },
    {
      id: "cathy-subpages",
      label: "Cathy · all subpages",
      path: "/admin/operations/staff/sales/follow-ups",
      audience: "cathy",
      status: "conditional",
      notes: "Follow-ups, meetings, performance, earnings, relationships, prospect detail.",
    },
    {
      id: "tyler-overview",
      label: "Tyler · overview",
      path: "/admin/operations/staff/sales",
      audience: "tyler",
      status: "conditional",
      notes: "Existing BDS dev actor only in isolated DB. No duplicate production account.",
    },
    {
      id: "tyler-subpages",
      label: "Tyler · all subpages",
      path: "/admin/operations/staff/sales/meetings",
      audience: "tyler",
      status: "conditional",
      notes: "Discovery, follow-ups, meetings, performance, earnings, resources.",
    },
    {
      id: "design-cert",
      label: "Flagship design certification",
      path: "/admin/operations/design-system/flagship-review",
      audience: "founder",
      status: "conditional",
      notes: "Component reference. Quick actions hidden on this route.",
    },
    {
      id: "activation-hub",
      label: "Commercial activation review hub",
      path: "/admin/operations/staff/oversight/sales-review",
      audience: "all",
      status: "certified",
      notes: "Certification table, Flagship preview controls, staff launchers.",
    },
  ];
}

export function statusLabel(status: CertificationStatus): string {
  switch (status) {
    case "certified":
      return "Engineering certified";
    case "conditional":
      return "Conditional (isolated dev)";
    case "pending":
      return "Pending";
    case "not_started":
      return "Not started";
  }
}