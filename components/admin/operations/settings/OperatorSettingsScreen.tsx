import {
  KxdPage,
} from "@/components/os";
import { ThemePreferenceControl } from "@/components/os/ThemePreferenceControl";
import { OperationsPageHero } from "@/components/admin/operations/shared/OperationsPageHero";
import { OperationsShell } from "@/components/admin/operations/shared/OperationsShell";
import { FOUNDER_HYBRID_SHELL_ENABLED } from "@/lib/admin/founder-hybrid/flags";

/**
 * Operator Settings — device preferences (Batch E theme system).
 * Visual/preference only; no auth, billing, or workflow changes.
 */
export function OperatorSettingsScreen({
  variant = "full",
}: {
  variant?: "full" | "staff";
}) {
  return (
    <OperationsShell activeId="settings" variant={variant} showQuickActions={false}>
      <KxdPage
        className={[
          "kxd-os-page--ops",
          FOUNDER_HYBRID_SHELL_ENABLED ? "kxd-founder-page kxd-founder-settings" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <OperationsPageHero
          eyebrow="Preferences"
          title="Settings"
          lead="Appearance and device preferences for your KXD OS shell. Changes stay on this browser."
        />

        <div className="kxd-founder-settings__panel kxd-os-card">
          <ThemePreferenceControl />
        </div>
      </KxdPage>
    </OperationsShell>
  );
}
