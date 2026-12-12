"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ResolvedExperienceProfile } from "@/lib/ces";
import { PORTAL_CLIENT_LANGUAGE } from "@/lib/ces/copy/portal-language";

export interface CesPortalWelcomeProps {
  profile: ResolvedExperienceProfile;
  clientName: string;
  websiteUrl: string | null;
  /** Post-welcome destination (Primal management bridge preserves calendar/leads). */
  continuePath?: string;
}

async function markWelcomeComplete(): Promise<boolean> {
  const res = await fetch("/api/portal/welcome/complete", { method: "POST" });
  const data = (await res.json()) as { ok?: boolean };
  return res.ok && Boolean(data.ok);
}

export function CesPortalWelcome({
  profile,
  clientName,
  websiteUrl,
  continuePath = "/portal",
}: CesPortalWelcomeProps) {
  const router = useRouter();
  const [busy, setBusy] = useState<"review" | "continue" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const logoUrl = profile.identity.logoUrl;
  const logoAlt = profile.identity.logoAlt ?? clientName;
  const hasLogo = Boolean(logoUrl);

  const intro = hasLogo
    ? PORTAL_CLIENT_LANGUAGE.welcomeIntroWithBrand(clientName)
    : PORTAL_CLIENT_LANGUAGE.welcomeIntroNoBrand;
  const closing = hasLogo
    ? PORTAL_CLIENT_LANGUAGE.welcomeClosingWithBrand(clientName)
    : PORTAL_CLIENT_LANGUAGE.welcomeClosingNoBrand;

  async function goTo(path: string, action: "review" | "continue") {
    setBusy(action);
    setError(null);
    try {
      const ok = await markWelcomeComplete();
      if (!ok) {
        setError(PORTAL_CLIENT_LANGUAGE.welcomeError);
        return;
      }
      router.push(path);
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="kxd-ces-welcome">
      <div className="kxd-ces-welcome__atmosphere" aria-hidden />
      <div className="kxd-ces-welcome__inner kxd-ces-welcome__inner--enter">
        <header className="kxd-ces-welcome__identity">
          {hasLogo && logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={logoAlt} className="kxd-ces-welcome__logo" />
          ) : (
            <p className="kxd-ces-welcome__client">{clientName}</p>
          )}
          <span className="kxd-ces-welcome__accent" aria-hidden />
        </header>

        <div className="kxd-ces-welcome__body">
          <h1 className="kxd-ces-welcome__title">{PORTAL_CLIENT_LANGUAGE.welcomeTitle}</h1>
          <p className="kxd-ces-welcome__workspace">{PORTAL_CLIENT_LANGUAGE.welcomeWorkspaceLabel}</p>
          <p className="kxd-ces-welcome__intro">{intro}</p>
          <p className="kxd-ces-welcome__lead">{PORTAL_CLIENT_LANGUAGE.welcomeBody}</p>

          <div className="kxd-ces-welcome__purpose kxd-ces-welcome__next-steps">
            <p className="kxd-ces-welcome__purpose-heading">
              {PORTAL_CLIENT_LANGUAGE.engagementActiveEyebrow}
            </p>
            <p className="kxd-ces-welcome__intro" style={{ marginTop: 0 }}>
              {PORTAL_CLIENT_LANGUAGE.engagementActiveTitle}
            </p>
            <p className="kxd-ces-welcome__purpose-heading">
              {PORTAL_CLIENT_LANGUAGE.needsFromYouHeading}
            </p>
            <ol className="kxd-ces-welcome__purpose-steps">
              {PORTAL_CLIENT_LANGUAGE.needsFromYouItems.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p className="kxd-ces-welcome__purpose-heading">
              {PORTAL_CLIENT_LANGUAGE.kxdDoingHeading}
            </p>
            <ol className="kxd-ces-welcome__purpose-steps">
              {PORTAL_CLIENT_LANGUAGE.kxdDoingItems.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p className="kxd-ces-welcome__purpose-heading">
              {PORTAL_CLIENT_LANGUAGE.upcomingHeading}
            </p>
            <ol className="kxd-ces-welcome__purpose-steps">
              {PORTAL_CLIENT_LANGUAGE.upcomingItems.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="kxd-ces-welcome__purpose">
            <p className="kxd-ces-welcome__purpose-heading">
              {PORTAL_CLIENT_LANGUAGE.welcomePurposeHeading}
            </p>
            <ol className="kxd-ces-welcome__purpose-steps">
              {PORTAL_CLIENT_LANGUAGE.welcomePurposeSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>

          <p className="kxd-ces-welcome__closing">{closing}</p>
        </div>

        <div className="kxd-ces-welcome__actions">
          {error ? (
            <p className="kxd-ces-welcome__error" role="alert">
              {error}
            </p>
          ) : null}
          {websiteUrl ? (
            <button
              type="button"
              className="kxd-ces-btn kxd-ces-btn--primary"
              disabled={busy != null}
              onClick={() => void goTo("/portal/website-review/session/new", "review")}
            >
              {busy === "review"
                ? PORTAL_CLIENT_LANGUAGE.welcomeOpening
                : PORTAL_CLIENT_LANGUAGE.welcomeStartReviewing}
            </button>
          ) : null}
          <button
            type="button"
            className="kxd-ces-btn kxd-ces-btn--ghost"
            disabled={busy != null}
            onClick={() => void goTo(continuePath, "continue")}
          >
            {busy === "continue"
              ? PORTAL_CLIENT_LANGUAGE.welcomeEntering
              : PORTAL_CLIENT_LANGUAGE.welcomeEnterWorkspace}
          </button>
        </div>
      </div>
    </div>
  );
}
