"use client";

import { useEffect, useState } from "react";
import { StaffSalesSectionPage } from "@/components/admin/operations/staff/StaffSalesSectionPage";
import type { StaffBookingSlot } from "@/lib/sales-intelligence/scheduling/staff-booking";

export function StaffSalesMeetingsScreen({
  initialProspectId,
}: {
  initialProspectId: number | null;
}) {
  const [slots, setSlots] = useState<StaffBookingSlot[]>([]);
  const [prospectId, setProspectId] = useState(
    initialProspectId != null ? String(initialProspectId) : "",
  );
  const [selectedSlot, setSelectedSlot] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [availabilityMode, setAvailabilityMode] = useState<string | null>(null);
  const [lastBookingStatus, setLastBookingStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void fetch("/api/admin/staff/sales/meetings/availability")
      .then((r) => r.json())
      .then((j: { slots?: StaffBookingSlot[]; mode?: string }) => {
        setSlots(j.slots ?? []);
        setAvailabilityMode(j.mode ?? null);
      })
      .catch(() => setSlots([]));
  }, []);

  async function submitBooking() {
    if (!prospectId.trim() || !selectedSlot) return;
    setBusy(true);
    setMessage(null);
    try {
      const slot = slots.find((s) => s.start === selectedSlot);
      const res = await fetch(`/api/admin/staff/sales/leads/${prospectId.trim()}/book`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotStart: slot?.start,
          slotEnd: slot?.end,
          durationMinutes: 30,
        }),
      });
      const payload = (await res.json()) as {
        success?: boolean;
        message?: string;
        error?: string;
        mode?: string;
        status?: string;
        bookingId?: number;
      };
      setLastBookingStatus(payload.status ?? null);
      setMessage(
        payload.message ??
          payload.error ??
          (payload.success ? "Request recorded." : "Booking could not be completed."),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <StaffSalesSectionPage
      title="Meetings"
      lead="Book founder discovery time from an assigned prospect. Availability uses authorized slots only, not private calendar details."
    >
      <label className="kxd-os-field">
        <span className="kxd-os-field__label">Prospect record ID</span>
        <input
          className="kxd-os-input"
          value={prospectId}
          onChange={(e) => setProspectId(e.target.value)}
          placeholder="From prospect URL"
        />
      </label>
      <label className="kxd-os-field" style={{ marginTop: "1rem" }}>
        <span className="kxd-os-field__label">Available slot</span>
        <select
          className="kxd-os-input"
          value={selectedSlot}
          onChange={(e) => setSelectedSlot(e.target.value)}
        >
          <option value="">Select a time</option>
          {slots.map((slot) => (
            <option key={slot.start} value={slot.start}>
              {slot.label}
            </option>
          ))}
        </select>
      </label>
      <p className="kxd-os-meta" style={{ marginTop: "0.75rem" }}>
        {availabilityMode === "live"
          ? "Availability is derived from founder calendar busy time. Event titles stay private."
          : "Practice slots are shown until live calendar booking is enabled. Simulation saves workflow state only."}
      </p>
      <button
        type="button"
        className="kxd-os-btn"
        style={{ marginTop: "1rem" }}
        disabled={busy || !prospectId || !selectedSlot}
        onClick={() => void submitBooking()}
      >
        {busy ? "Submitting…" : "Request founder meeting"}
      </button>
      {message ? (
        <p className="kxd-os-body" style={{ marginTop: "1rem" }}>
          {message}
          {lastBookingStatus ? ` Status: ${lastBookingStatus}.` : ""}
        </p>
      ) : null}
    </StaffSalesSectionPage>
  );
}