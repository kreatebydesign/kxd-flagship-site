"use client";

import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";
import { StaffSalesMeetingsBookingPanel } from "@/components/admin/operations/staff/StaffSalesMeetingsBookingPanel";

export function StaffSalesMeetingsScreen({
  initialProspectId,
}: {
  initialProspectId: number | null;
}) {
  return (
    <StaffSalesSectionPage
      title="Meetings"
      lead="Book founder discovery time from an assigned prospect. Availability uses authorized slots only, not private calendar details."
    >
      <StaffSalesMeetingsBookingPanel initialProspectId={initialProspectId} />
    </StaffSalesSectionPage>
  );
}