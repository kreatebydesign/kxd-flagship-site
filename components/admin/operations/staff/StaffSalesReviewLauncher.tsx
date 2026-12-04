"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Manifest = {
  users: { founderEmail: string; cdsUserId: number; bdsUserId: number };
  leads: { cdsPrimaryLeadId: number; bdsPrimaryLeadId: number; meetingPrepLeadId: number };
};

export function StaffSalesReviewLauncher({ manifest }: { manifest: Manifest | null }) {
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

  const cdsId = manifest?.users.cdsUserId;
  const bdsId = manifest?.users.bdsUserId;
  const cdsLead = manifest?.leads.cdsPrimaryLeadId;
  const meetingLead = manifest?.leads.meetingPrepLeadId;

  return (
    <div className="kxd-os-form-stack" style={{ maxWidth: 520 }}>
      <p className="kxd-os-meta">
        Log in as founder, then use preview to view Cathy or Tyler sales workspaces without
        signing out. Preview is read-only.
      </p>
      {error ? <p className="kxd-os-meta">{error}</p> : null}
      <button
        type="button"
        className="kxd-os-btn"
        disabled={!cdsId || busy != null}
        onClick={() => cdsId && void startPreview(cdsId, "/admin/operations/staff/sales")}
      >
        {busy === String(cdsId) ? "Starting…" : "Preview Cathy — Client Development"}
      </button>
      <button
        type="button"
        className="kxd-os-btn kxd-os-btn--ghost"
        disabled={!cdsId || busy != null}
        onClick={() =>
          cdsId && void startPreview(cdsId, "/admin/operations/staff/sales?experience=flagship")
        }
      >
        Cathy — flagship workspace preview
      </button>
      <button
        type="button"
        className="kxd-os-btn kxd-os-btn--ghost"
        disabled={!bdsId || busy != null}
        onClick={() => bdsId && void startPreview(bdsId, "/admin/operations/staff/sales")}
      >
        {busy === String(bdsId) ? "Starting…" : "Preview Tyler — Business Development"}
      </button>
      <button
        type="button"
        className="kxd-os-btn kxd-os-btn--ghost"
        disabled={!bdsId || busy != null}
        onClick={() =>
          bdsId && void startPreview(bdsId, "/admin/operations/staff/sales?experience=flagship")
        }
      >
        Tyler — flagship workspace preview
      </button>
      <button
        type="button"
        className="kxd-os-btn kxd-os-btn--ghost"
        disabled={busy != null}
        onClick={() => void exitPreview()}
      >
        {busy === "exit" ? "Exiting…" : "Exit staff preview"}
      </button>
      <hr />
      <p className="kxd-os-meta">Direct routes (after preview or staff login)</p>
      <ul className="kxd-os-meta">
        <li>
          <a href="/admin/sales">Founder sales dashboard</a>
        </li>
        <li>
          <a href="/admin/operations/staff/sales">Staff sales overview</a>
        </li>
        {cdsLead ? (
          <li>
            <a href={`/admin/operations/staff/sales/${cdsLead}`}>Cathy prospect detail (dev)</a>
          </li>
        ) : null}
        {meetingLead ? (
          <li>
            <a href={`/admin/sales/meeting-prep/${meetingLead}`}>Founder meeting prep (dev)</a>
          </li>
        ) : null}
        <li>
          <a href="/admin/sales/discover">Opportunity Radar</a>
        </li>
      </ul>
    </div>
  );
}