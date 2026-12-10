import Link from "next/link";
import type { FounderMeetingBrief } from "@/lib/sales-intelligence/executive/meeting-brief";

function ProductBriefSection({
  title,
  items,
  empty = "None captured yet.",
}: {
  title: string;
  items: string[];
  empty?: string;
}) {
  return (
    <section className="kxd-product-section-block">
      <h2 className="kxd-product-section-title">{title}</h2>
      {items.length ? (
        <ul className="kxd-product-empty" style={{ paddingLeft: "1.25rem", color: "var(--kxd-product-text-secondary)" }}>
          {items.map((item) => (
            <li key={item} style={{ marginBottom: "0.35rem" }}>
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="kxd-product-empty">{empty}</p>
      )}
    </section>
  );
}

export function ProductFounderMeetingPrep({
  leadId,
  brief,
}: {
  leadId: number;
  brief: FounderMeetingBrief;
}) {
  return (
    <div className="kxd-product-page kxd-product-sales">
      <header className="kxd-product-page__header">
        <p className="kxd-product-page__summary">
          <Link href="/admin/sales">Sales</Link>
          {" · "}
          <Link href={`/admin/sales?focus=${leadId}`}>Prospect</Link>
          {" · "}
          <Link href={`/admin/sales/meeting-prep/${leadId}/cheat-sheet`}>One-page sheet</Link>
        </p>
        <h1 className="kxd-product-page__title">Meeting preparation</h1>
        <p className="kxd-product-page__lede">
          Confidential founder brief · {brief.companyName}
        </p>
      </header>

      <section className="kxd-product-section-block">
        <h2 className="kxd-product-section-title">Executive summary</h2>
        <p className="kxd-product-page__summary">{brief.executiveSummary}</p>
      </section>

      <ProductBriefSection title="Verified business information" items={brief.verifiedBusinessFacts} />
      <ProductBriefSection
        title="Verified contact information"
        items={brief.verifiedContactFacts}
        empty="No verified contact fields on the sales record."
      />
      <ProductBriefSection
        title="Conversation history"
        items={brief.conversationHistory}
        empty="No staff conversations logged yet."
      />
      <ProductBriefSection title="Identified needs (from notes)" items={brief.identifiedNeeds} />
      <ProductBriefSection title="Relevant KXD services" items={brief.suggestedServices} />
      <ProductBriefSection title="Discovery questions" items={brief.discoveryQuestions} />
      <ProductBriefSection title="Talking points" items={brief.talkingPoints} />
      <ProductBriefSection title="Buying signals (verified only)" items={brief.buyingSignals} />
      <ProductBriefSection title="Objection preparation" items={brief.objectionPreparation} />
      <ProductBriefSection title="Recommended next steps" items={brief.recommendedNextSteps} />
      <ProductBriefSection title="Unknowns and assumptions" items={brief.assumptionsAndUnknowns} />
      <ProductBriefSection
        title="Source references"
        items={brief.sources}
        empty="No provenance recorded."
      />
    </div>
  );
}