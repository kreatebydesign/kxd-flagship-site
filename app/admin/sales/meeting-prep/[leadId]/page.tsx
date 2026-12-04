import Link from "next/link";
import { redirect } from "next/navigation";
import { requirePayloadAdminPage } from "@/lib/admin/auth";
import { staffActorFromUser } from "@/lib/staff/actor";
import { isFounderOrAdmin } from "@/lib/staff/permissions";
import { loadFounderMeetingBriefForLead } from "@/lib/staff/sales/founder-meeting-brief";

export const dynamic = "force-dynamic";

export default async function FounderMeetingPrepPage({
  params,
}: {
  params: Promise<{ leadId: string }>;
}) {
  const { leadId: raw } = await params;
  const leadId = Number(raw);
  const user = await requirePayloadAdminPage(`/admin/sales/meeting-prep/${raw}`);
  const actor = staffActorFromUser(user);
  if (!actor || !isFounderOrAdmin(actor)) {
    redirect("/admin/sales");
  }

  const brief = await loadFounderMeetingBriefForLead({ actor, leadId });
  if (!brief) {
    redirect("/admin/sales");
  }

  return (
    <div className="kxd-os-page kxd-os-page--ops" style={{ padding: "2rem", maxWidth: 880 }}>
      <p className="kxd-os-meta">
        <Link href="/admin/sales" className="kxd-os-link-quiet">
          Sales pipeline
        </Link>
        {" · "}
        <Link href={`/admin/sales?focus=${leadId}`} className="kxd-os-link-quiet">
          Prospect
        </Link>
      </p>
      <h1 style={{ marginTop: "0.5rem" }}>Meeting preparation</h1>
      <p className="kxd-os-meta">Confidential founder brief · {brief.companyName}</p>
      <section style={{ marginTop: "1.5rem" }}>
        <h2>Executive summary</h2>
        <p>{brief.executiveSummary}</p>
      </section>
      <section style={{ marginTop: "1.25rem" }}>
        <h2>Discovery questions</h2>
        <ul>
          {brief.discoveryQuestions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
      </section>
      <section style={{ marginTop: "1.25rem" }}>
        <h2>Talking points</h2>
        <ul>
          {brief.talkingPoints.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>
      <section style={{ marginTop: "1.25rem" }}>
        <h2>Buying signals (verified only)</h2>
        <ul>
          {brief.buyingSignals.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
      <section style={{ marginTop: "1.25rem" }}>
        <h2>Unknowns</h2>
        <ul>
          {brief.assumptionsAndUnknowns.map((u) => (
            <li key={u}>{u}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}