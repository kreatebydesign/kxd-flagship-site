/**
 * Founder / full-operations surfaces under /admin/operations (excluding /staff).
 * Enforces restricted-staff deny-by-default even when pathname headers are absent.
 */
import { StudioOperationsChrome } from "@/components/admin/operations/shared/StudioOperationsChrome";
import { KxdProductAppShell } from "@/components/os/product/KxdProductAppShell";
import { isProductExperienceActive } from "@/lib/design-system/product-experience-active";
import { requireStaffAwarePage, resolveRequestPathname } from "@/lib/staff/guard";
import { resolveStudioOperationsGuardPath } from "@/lib/staff/studio-operations-path";
import { timePhase } from "@/lib/perf/request-phases";
import { resolveFounderProductNavActiveId } from "@/lib/design-system/resolve-product-nav-active";

export const dynamic = "force-dynamic";

export default async function StudioOperationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const raw = await resolveRequestPathname("");
  await timePhase("studio.guard", () =>
    requireStaffAwarePage(resolveStudioOperationsGuardPath(raw)),
  );

  const product = await isProductExperienceActive();
  if (product) {
    const activeId = resolveFounderProductNavActiveId(raw);
    return (
      <KxdProductAppShell activeId={activeId}>{children}</KxdProductAppShell>
    );
  }

  return <StudioOperationsChrome>{children}</StudioOperationsChrome>;
}

