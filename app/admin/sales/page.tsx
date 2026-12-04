import { PipelineScreen } from "@/components/admin/sales/PipelineScreen";
import { SalesProductExperience } from "@/components/admin/product/SalesProductExperience";
import { isProductExperienceActive } from "@/lib/design-system/product-experience-active";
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

export const dynamic = "force-dynamic";

export default async function SalesPipelinePage({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string; experience?: string; eliteConcept?: string }>;
}) {
  const params = await searchParams;
  const focusRaw = params.focus?.trim();
  const focusId = focusRaw && /^\d+$/.test(focusRaw) ? Number(focusRaw) : null;
  const data = await getSalesWorkspace();

  if (await isProductExperienceActive()) {
    return <SalesProductExperience data={data} focusId={focusId} />;
  }

  const allowLegacySignature = process.env.KXD_FLAGSHIP_ALLOW_SIGNATURE === "1";
  const signatureV2 =
    allowLegacySignature && isSignatureV2ExperienceRequested(params.experience);
  const signatureV1 =
    allowLegacySignature &&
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

  return <PipelineScreen data={data} focusId={focusId} />;
}