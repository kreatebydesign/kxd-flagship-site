import Link from "next/link";
import { redirect } from "next/navigation";
import { ProductFounderMeetingPrep } from "@/components/admin/product/commercial/ProductFounderMeetingPrep";
import { isProductExperienceActive } from "@/lib/design-system/product-experience-active";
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

  if (await isProductExperienceActive()) {
    return <ProductFounderMeetingPrep leadId={leadId} brief={brief} />;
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
        {" · "}
        <Link href={`/admin/sales/meeting-prep/${leadId}/cheat-sheet`} className="kxd-os-link-quiet">
          One-page cheat sheet
        </Link>
      </p>
      <h1 style={{ marginTop: "0.5rem" }}>Meeting preparation</h1>
      <p className="kxd-os-meta">Confidential founder brief · {brief.companyName}</p>
      <section style={{ marginTop: "1.5rem" }}>
        <h2>Executive summary</h2>
        <p>{brief.executiveSummary}</p>
      </section>
      <section style={{ marginTop: "1.25rem" }}>
        <h2>Verified business information</h2>
        <ul>
          {brief.verifiedBusinessFacts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </section>
      <section style={{ marginTop: "1.25rem" }}>
        <h2>Verified contact information</h2>
        <ul>
          {brief.verifiedContactFacts.length ? (
            brief.verifiedContactFacts.map((f) => <li key={f}>{f}</li>)
          ) : (
            <li>No verified contact fields on the sales record.</li>
          )}
        </ul>
      </section>
      <section style={{ marginTop: "1.25rem" }}>
        <h2>Conversation history</h2>
        <ul>
          {brief.conversationHistory.length ? (
            brief.conversationHistory.map((line) => <li key={line}>{line}</li>)
          ) : (
            <li>No staff conversations logged yet.</li>
          )}
        </ul>
      </section>
      <section style={{ marginTop: "1.25rem" }}>
        <h2>Identified needs (from notes)</h2>
        <ul>
          {brief.identifiedNeeds.length ? (
            brief.identifiedNeeds.map((n) => <li key={n}>{n}</li>)
          ) : (
            <li>None captured yet.</li>
          )}
        </ul>
      </section>
      <section style={{ marginTop: "1.25rem" }}>
        <h2>Relevant KXD services</h2>
        <ul>
          {brief.suggestedServices.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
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
        <h2>Objection preparation</h2>
        <ul>
          {brief.objectionPreparation.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </section>
      <section style={{ marginTop: "1.25rem" }}>
        <h2>Recommended next steps</h2>
        <ul>
          {brief.recommendedNextSteps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
      <section style={{ marginTop: "1.25rem" }}>
        <h2>Unknowns and assumptions</h2>
        <ul>
          {brief.assumptionsAndUnknowns.map((u) => (
            <li key={u}>{u}</li>
          ))}
        </ul>
      </section>
      <section style={{ marginTop: "1.25rem" }}>
        <h2>Source references</h2>
        <ul>
          {brief.sources.length ? (
            brief.sources.map((s) => <li key={s}>{s}</li>)
          ) : (
            <li>No provenance recorded.</li>
          )}
        </ul>
      </section>
    </div>
  );
}