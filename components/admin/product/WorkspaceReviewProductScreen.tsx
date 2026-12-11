"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { WorkspaceReviewStaffProfile } from "@/lib/sales-intelligence/dev/workspace-review-profiles";
import type { SalesReviewManifest } from "@/lib/sales-intelligence/dev/review-manifest";

const FOUNDER_LINKS = [
  { label: "Today", href: "/admin/operations/today" },
  { label: "Sales", href: "/admin/sales" },
  { label: "Discover", href: "/admin/sales/discover" },
  { label: "Staff Today", href: "/admin/operations/staff" },
] as const;

export function WorkspaceReviewProductScreen({
  manifest,
  profiles,
}: {
  manifest: SalesReviewManifest | null;
  profiles: WorkspaceReviewStaffProfile[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function startPreview(staffUserId: number, redirectTo: string) {
    setBusy(String(staffUserId));
    setError(null);
    try {
      const res = await fetch("/api/admin/staff/preview/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ staffUserId }),
      });
      const body = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !body.success) {
        setError(body.error ?? "Preview could not start.");
        return;
      }
      window.location.assign(redirectTo);
    } catch {
      setError("Preview could not start.");
    } finally {
      setBusy(null);
    }
  }

  async function exitPreview() {
    setBusy("exit");
    setError(null);
    try {
      const res = await fetch("/api/admin/staff/preview/exit", { method: "POST" });
      const body = (await res.json()) as { success?: boolean };
      if (!res.ok || !body.success) {
        setError("Could not exit preview.");
        return;
      }
      router.refresh();
    } catch {
      setError("Could not exit preview.");
    } finally {
      setBusy(null);
    }
  }

  const cdsLead = manifest?.leads.cdsPrimaryLeadId;
  const meetingLead = manifest?.leads.meetingPrepLeadId;

  return (
    <div className="kxd-product-page kxd-product-sales kxd-product-workspace-review">
      <header className="kxd-product-page__header kxd-product-sales__header">
        <div className="kxd-product-sales__header-row">
          <div>
            <p className="kxd-product-page__summary">
              <Link href="/admin/operations/staff/oversight">Staff oversight</Link>
            </p>
            <h1 className="kxd-product-page__title">Workspace review</h1>
            <p className="kxd-product-page__lede">
              Preview authorized staff workspaces in read-only mode. Isolated fixtures only.
            </p>
          </div>
          <button
            type="button"
            className="kxd-product-btn kxd-product-btn--ghost"
            disabled={busy != null}
            onClick={() => void exitPreview()}
          >
            {busy === "exit" ? "Exiting…" : "Exit preview"}
          </button>
        </div>
      </header>

      {error ? <p className="kxd-product-empty">{error}</p> : null}

      <div className="kxd-product-metrics kxd-product-metrics--4">
        <div className="kxd-product-metric">
          <p className="kxd-product-stat__value">{profiles.length || "—"}</p>
          <p className="kxd-product-stat__label">Preview roles</p>
        </div>
        <div className="kxd-product-metric">
          <p className="kxd-product-stat__value">{FOUNDER_LINKS.length}</p>
          <p className="kxd-product-stat__label">Founder surfaces</p>
        </div>
        <div className="kxd-product-metric">
          <p className="kxd-product-stat__value kxd-product-stat__value--empty">—</p>
          <p className="kxd-product-stat__label">Production data</p>
        </div>
        <div className="kxd-product-metric">
          <p className="kxd-product-stat__value kxd-product-stat__value--empty">—</p>
          <p className="kxd-product-stat__label">Preview is read-only</p>
        </div>
      </div>

      <div className="kxd-product-sales__layout">
        <div className="kxd-product-sales__aside">
          <section aria-labelledby="workspace-review-founder">
            <h2 id="workspace-review-founder" className="kxd-product-section-title">
              Founder
            </h2>
            <ul className="kxd-product-compact-list">
              {FOUNDER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="kxd-product-compact-list__link">
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="kxd-product-section-block" aria-labelledby="workspace-review-fixtures">
            <h2 id="workspace-review-fixtures" className="kxd-product-section-title">
              Fixture routes
            </h2>
            <ul className="kxd-product-compact-list">
              <li>
                <Link
                  href="/admin/operations/staff/sales"
                  className="kxd-product-compact-list__link"
                >
                  <span>Staff commercial overview</span>
                </Link>
              </li>
              {cdsLead ? (
                <li>
                  <Link
                    href={`/admin/operations/staff/sales/${cdsLead}`}
                    className="kxd-product-compact-list__link"
                  >
                    <span>Prospect detail (CDS fixture)</span>
                  </Link>
                </li>
              ) : null}
              {meetingLead ? (
                <li>
                  <Link
                    href={`/admin/sales/meeting-prep/${meetingLead}`}
                    className="kxd-product-compact-list__link"
                  >
                    <span>Meeting prep (fixture)</span>
                  </Link>
                </li>
              ) : null}
            </ul>
          </section>
        </div>

        <section aria-labelledby="workspace-review-staff" className="kxd-product-sales__main">
          <h2
            id="workspace-review-staff"
            className="kxd-product-section-title kxd-product-section-title--inline"
          >
            Staff preview
          </h2>

          {profiles.length === 0 ? (
            <p className="kxd-product-empty">
              Isolated fixtures are not loaded. Seed the sales intelligence dev database first.
            </p>
          ) : (
            <table className="kxd-product-opp-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Role</th>
                  <th scope="col">Workspace</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {profiles.map((profile) => (
                  <tr key={profile.userId}>
                    <td>{profile.displayName}</td>
                    <td className="kxd-product-table__secondary">{profile.roleTitle}</td>
                    <td className="kxd-product-table__secondary">{profile.workspaceLabel}</td>
                    <td>
                      <button
                        type="button"
                        className="kxd-product-btn kxd-product-btn--primary"
                        disabled={busy != null}
                        onClick={() =>
                          void startPreview(profile.userId, profile.previewHref)
                        }
                      >
                        {busy === String(profile.userId) ? "Opening…" : "Preview workspace"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="kxd-product-actions">
            <Link href="/admin/operations/staff" className="kxd-product-btn kxd-product-btn--ghost">
              Staff Today
            </Link>
            <Link
              href="/admin/operations/staff/oversight/sales-compensation"
              className="kxd-product-btn kxd-product-btn--ghost"
            >
              Team compensation
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}