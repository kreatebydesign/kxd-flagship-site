import type { Metadata } from "next";
import { StrategicAgreementSigningClient } from "@/components/strategic-agreement/StrategicAgreementSigningClient";
import { loadStrategicSigningContext } from "@/lib/strategic-master-agreement/signing/workflow";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign agreement | Kreate by Design",
  robots: { index: false, follow: false },
  other: { referrer: "no-referrer" },
};

function SignUnavailable(props: { title: string; message: string }) {
  return (
    <main className="kxd-strat-client">
      <header className="kxd-strat-client__cover" style={{ minHeight: "40vh" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/migrated-assets/brand/kxd-logo-transparent.png"
          alt="Kreate by Design"
          className="kxd-strat-client__logo"
          width={72}
          height={68}
        />
        <p className="kxd-strat-client__eyebrow">Agreement signing</p>
        <h1 className="kxd-strat-client__title">{props.title}</h1>
        <p className="kxd-strat-client__meta">{props.message}</p>
      </header>
    </main>
  );
}

export default async function StrategicAgreementSignPage({
  params,
}: {
  params: Promise<{ publicToken: string }>;
}) {
  const { publicToken } = await params;
  const ctx = await loadStrategicSigningContext(publicToken);
  if (!ctx || ctx.unavailable) {
    const completed = Boolean(ctx && "completed" in ctx && ctx.completed);
    return (
      <SignUnavailable
        title="Agreement unavailable"
        message={
          completed
            ? "This agreement is fully executed. Contact Kreate by Design if you need a copy."
            : "This signing link is invalid, expired, or has been revoked. Ask Kreate by Design for a new link."
        }
      />
    );
  }

  return (
    <StrategicAgreementSigningClient
        publicToken={publicToken}
        title={ctx.title}
        clientDisplayName={ctx.clientDisplayName}
        agreementVersion={ctx.agreementVersion}
        reviewStatusLabel={ctx.reviewStatusLabel}
        body={ctx.body}
        alreadySigned={ctx.alreadySigned}
        multiEntity={ctx.multiEntity}
        clientParties={ctx.clientParties}
        pdfHref={`/api/agreement/sign/${encodeURIComponent(publicToken)}/pdf`}
      />
  );
}