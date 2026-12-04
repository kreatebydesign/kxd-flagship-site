import Link from "next/link";
import { redirect } from "next/navigation";
import { requirePayloadAdminPage } from "@/lib/admin/auth";
import { staffActorFromUser } from "@/lib/staff/actor";
import { isFounderOrAdmin } from "@/lib/staff/permissions";
import { loadFounderMeetingBriefForLead } from "@/lib/staff/sales/founder-meeting-brief";
import { MeetingCheatSheetPrint } from "@/components/admin/sales/MeetingCheatSheetPrint";

export const dynamic = "force-dynamic";

export default async function FounderMeetingCheatSheetPage({
  params,
}: {
  params: Promise<{ leadId: string }>;
}) {
  const { leadId: raw } = await params;
  const leadId = Number(raw);
  const user = await requirePayloadAdminPage(`/admin/sales/meeting-prep/${raw}/cheat-sheet`);
  const actor = staffActorFromUser(user);
  if (!actor || !isFounderOrAdmin(actor)) {
    redirect("/admin/sales");
  }

  const brief = await loadFounderMeetingBriefForLead({ actor, leadId });
  if (!brief) redirect("/admin/sales");

  return (
    <div className="kxd-os-page kxd-os-page--ops meeting-cheat-sheet" style={{ padding: "2rem", maxWidth: 720 }}>
      <style>{`
        @media print {
          .meeting-cheat-sheet-nav { display: none; }
          body { background: #fff; color: #111; }
        }
      `}</style>
      <p className="kxd-os-meta meeting-cheat-sheet-nav">
        <Link href={`/admin/sales/meeting-prep/${leadId}`} className="kxd-os-link-quiet">
          Full brief
        </Link>
        {" · "}
        <MeetingCheatSheetPrint />
      </p>
      <h1 style={{ marginTop: "0.5rem" }}>Meeting cheat sheet</h1>
      <p className="kxd-os-meta">Founder only · {brief.companyName}</p>
      <pre
        style={{
          whiteSpace: "pre-wrap",
          fontFamily: "inherit",
          lineHeight: 1.55,
          marginTop: "1.25rem",
          padding: "1rem",
          border: "1px solid var(--kxd-os-border-subtle, #333)",
          borderRadius: 8,
        }}
      >
        {brief.cheatSheetOnePager}
      </pre>
    </div>
  );
}