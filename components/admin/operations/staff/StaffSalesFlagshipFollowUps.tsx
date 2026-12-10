"use client";

import Link from "next/link";
import { StaffSalesFlagshipFrame } from "@/components/admin/operations/staff/StaffSalesFlagshipFrame";
import type { StaffSalesListData } from "@/lib/staff/sales/types";

export function StaffSalesFlagshipFollowUps({ data }: { data: StaffSalesListData }) {
  const queue = [...data.attention].sort((a, b) => (a.nextFollowUp ?? "").localeCompare(b.nextFollowUp ?? ""));

  return (
    <StaffSalesFlagshipFrame
      data={data}
      title="Follow-ups"
      lead="Daily queue of overdue, due today, and stalled conversations in your scope."
    >
      <section className="kxd-flagship-panel kxd-flagship-span-12">
        <h2 className="kxd-flagship-subtitle">Your follow-up queue ({queue.length})</h2>
        {queue.length === 0 ? (
          <p className="kxd-flagship-empty">You are caught up on follow-ups in your assigned prospects.</p>
        ) : (
          queue.map((row) => (
            <article key={row.id} className="kxd-flagship-record">
              <Link href={row.href} className="kxd-flagship-record__title">
                {row.companyName}
              </Link>
              <p className="kxd-flagship-secondary-line">
                {row.nextActionLabel}
                {row.attentionLabel ? ` · ${row.attentionLabel}` : ""}
              </p>
            </article>
          ))
        )}
      </section>
    </StaffSalesFlagshipFrame>
  );
}