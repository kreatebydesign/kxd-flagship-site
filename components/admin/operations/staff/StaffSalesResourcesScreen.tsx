"use client";

import { useState } from "react";
import Link from "next/link";
import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";
import { APPROVED_SALES_RESOURCES } from "@/lib/staff/sales/resources-content";

export function StaffSalesResourcesScreen() {
  const [copied, setCopied] = useState<string | null>(null);

  async function copyDraft(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
    }
  }

  return (
    <StaffSalesSectionPage
      title="Sales resources"
      lead="Approved positioning, qualification, and conversation guidance for the sales team."
    >
      <ul style={{ margin: 0, paddingLeft: "1.1rem" }}>
        {APPROVED_SALES_RESOURCES.map((item) => (
          <li key={item.title} style={{ marginBottom: "1.25rem" }}>
            <strong>{item.title}</strong>
            <p style={{ margin: "0.35rem 0 0" }}>{item.body}</p>
            {item.drafts?.map((draft) => (
              <DraftBlock
                key={draft.label}
                draft={draft}
                copied={copied}
                onCopy={copyDraft}
              />
            ))}
          </li>
        ))}
      </ul>
      <p className="kxd-os-meta" style={{ marginTop: "1.25rem" }}>
        Partner referral program remains separate.{" "}
        <Link href="/admin/training" className="kxd-os-link-quiet">
          Training modules
        </Link>
      </p>
    </StaffSalesSectionPage>
  );
}

function DraftBlock({
  draft,
  copied,
  onCopy,
}: {
  draft: { label: string; text: string };
  copied: string | null;
  onCopy: (text: string, label: string) => void;
}) {
  return (
    <div style={{ marginTop: "0.65rem" }}>
      <p className="kxd-os-meta" style={{ margin: 0 }}>
        {draft.label}
      </p>
      <p style={{ margin: "0.35rem 0", whiteSpace: "pre-wrap" }}>{draft.text}</p>
      <button type="button" className="kxd-os-btn kxd-os-btn--ghost" onClick={() => void onCopy(draft.text, draft.label)}>
        {copied === draft.label ? "Copied" : "Copy draft"}
      </button>
    </div>
  );
}