import Link from "next/link";
import { PipelineScreen } from "@/components/admin/sales/PipelineScreen";
import { FounderSignatureCommandCenter } from "@/components/admin/sales/signature/FounderSignatureCommandCenter";
import { FounderSignatureV2CommandCenter } from "@/components/admin/sales/signature-v2/FounderSignatureV2CommandCenter";
import { getSalesWorkspace } from "@/lib/sales/workspace";
import { getEliteExecutiveContext } from "@/lib/sales/elite-executive-context";
import { getSignatureV2Context } from "@/lib/sales/signature-v2-context";
import { requireStaffAwarePage } from "@/lib/staff/guard";
import {
  isEliteExplorationEnabled,
  isSignatureExperienceRequested,
  isSignatureV2ExperienceRequested,
} from "@/lib/sales-intelligence/dev/elite-exploration";
import { isFlagshipPreviewCookieActive } from "@/lib/design-system/flagship-preview-server";

export const dynamic = "force-dynamic";

function ClassicModeBar() {
  return (
    <nav
      className="kxd-signature-mode-bar kxd-signature-mode-bar--on-light"
      style={{ margin: "0 0.25rem 1rem", maxWidth: "none" }}
      aria-label="Experience mode"
    >
      <span style={{ fontWeight: 600 }}>Sales experience</span>
      <Link href="/admin/sales" aria-current="page">
        Classic (certified)
      </Link>
      <Link href="/admin/sales?experience=signature">Signature V1</Link>
    </nav>
  );
}

export default async function SalesPipelinePage({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string; experience?: string; eliteConcept?: string }>;
}) {
  const params = await searchParams;
  const focusRaw = params.focus?.trim();
  const focusId = focusRaw && /^\d+$/.test(focusRaw) ? Number(focusRaw) : null;
  const data = await getSalesWorkspace();
  const flagshipCookie = await isFlagshipPreviewCookieActive();

  const signatureV2 =
    isSignatureV2ExperienceRequested(params.experience) ||
    (isEliteExplorationEnabled() && flagshipCookie);
  const signatureV1 =
    !signatureV2 &&
    (isSignatureExperienceRequested(params.experience) ||
      isSignatureExperienceRequested(params.eliteConcept));

  if (isEliteExplorationEnabled() && signatureV2) {
    const user = await requireStaffAwarePage("/admin/sales");
    const v2 = await getSignatureV2Context(data, {
      firstName: (user as { firstName?: string }).firstName,
      name: (user as { name?: string }).name,
      email: (user as { email?: string }).email,
    });
    return <FounderSignatureV2CommandCenter data={data} v2={v2} />;
  }

  if (isEliteExplorationEnabled() && signatureV1) {
    const user = await requireStaffAwarePage("/admin/sales");
    const context = await getEliteExecutiveContext(data, {
      firstName: (user as { firstName?: string }).firstName,
      name: (user as { name?: string }).name,
      email: (user as { email?: string }).email,
    });
    return <FounderSignatureCommandCenter data={data} context={context} />;
  }

  if (isEliteExplorationEnabled()) {
    return (
      <>
        <ClassicModeBar />
        <PipelineScreen data={data} focusId={focusId} />
      </>
    );
  }

  return <PipelineScreen data={data} focusId={focusId} />;
}