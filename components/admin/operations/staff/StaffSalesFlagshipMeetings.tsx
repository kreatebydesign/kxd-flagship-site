"use client";

import Link from "next/link";
import { StaffSalesFlagshipFrame } from "@/components/admin/operations/staff/StaffSalesFlagshipFrame";
import { StaffSalesMeetingsBookingPanel } from "@/components/admin/operations/staff/StaffSalesMeetingsBookingPanel";
import type { StaffSalesListData } from "@/lib/staff/sales/types";

export function StaffSalesFlagshipMeetings({
  data,
  initialProspectId,
}: {
  data: StaffSalesListData;
  initialProspectId: number | null;
}) {
  return (
    <StaffSalesFlagshipFrame
      data={data}
      title="Meetings"
      lead="Book founder discovery time from an assigned prospect. Availability uses authorized slots only, not private calendar details."
    >
      <section className="kxd-flagship-panel kxd-flagship-span-12">
        <StaffSalesMeetingsBookingPanel initialProspectId={initialProspectId} />
        <p className="kxd-flagship-secondary-line" style={{ marginTop: "1.25rem" }}>
          After booking, the founder can open meeting prep from Sales. Your outreach and follow-ups stay on the prospect
          record.
        </p>
        <Link href="/admin/operations/staff/sales/follow-ups" className="kxd-flagship-btn" style={{ marginTop: "0.75rem" }}>
          Return to follow-ups
        </Link>
      </section>
    </StaffSalesFlagshipFrame>
  );
}