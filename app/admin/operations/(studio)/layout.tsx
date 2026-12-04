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
import type { OperationsNavId } from "@/components/admin/operations/shared/operations-nav";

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
    const activeId = resolveProductNavActiveId(raw);
    return (
      <KxdProductAppShell activeId={activeId}>{children}</KxdProductAppShell>
    );
  }

  return <StudioOperationsChrome>{children}</StudioOperationsChrome>;
}

function resolveProductNavActiveId(pathname: string): OperationsNavId {
  if (pathname.startsWith("/admin/sales")) return "sales-pipeline";
  if (pathname.includes("/today")) return "today";
  if (pathname.includes("/focus")) return "focus";
  if (pathname.includes("/review")) return "review";
  if (pathname.includes("/clients")) return "clients";
  if (pathname.includes("/work")) return "work";
  if (pathname.includes("/staff")) return "staff";
  if (pathname.includes("/accounts")) return "accounts";
  if (pathname.includes("/intelligence")) return "intelligence";
  return "today";
}
