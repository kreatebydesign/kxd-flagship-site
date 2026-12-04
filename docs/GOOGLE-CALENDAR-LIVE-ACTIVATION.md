# Google Calendar live booking activation

Readiness only. **Do not** enable production booking or send real invitations without founder approval.

## Authority model

- **Google Calendar** is the scheduling source of truth when `KXD_SALES_BOOKING_LIVE=1`.
- **Google Meet** is created when staff selects Meet on booking (`createMeet` on live provider).
- Staff availability API (`/api/admin/staff/sales/meetings/availability`) exposes **slot labels only**. Free/busy uses Google Calendar busy blocks; private event titles and descriptions are not returned to staff.

## Environment flags

| Variable | Purpose |
|----------|---------|
| `KXD_SALES_BOOKING_LIVE=1` | Enables live provider path in `booking-service` and Google-based slot generation |
| `KXD_SALES_BOOKING_PROVIDER=test` | Staging/test confirmations without Google writes; awards recognition points per policy |
| Default (unset) | **Simulated** bookings: persisted record, no calendar, **no** meeting recognition points |

## OAuth configuration (existing)

Set on the deployment that holds the founder calendar connection:

- `GOOGLE_CALENDAR_CLIENT_ID`
- `GOOGLE_CALENDAR_CLIENT_SECRET`
- `GOOGLE_CALENDAR_REFRESH_TOKEN`
- `GOOGLE_CALENDAR_ID` (target calendar)
- `GOOGLE_CALENDAR_REDIRECT_URI` (defaults to `/api/admin/calendar/oauth/callback`)
- Optional: `GOOGLE_CALENDAR_WORKING_HOURS_JSON` for slot generation bounds

Verify connection via existing admin calendar status helpers in `lib/google/calendar/validation.ts`.

## Activation steps (controlled)

1. Confirm OAuth on **staging** with founder calendar (or dedicated booking calendar).
2. Apply sales intelligence Postgres migration on staging (not production main without approval).
3. Run operational + privacy verifiers against staging Postgres.
4. Set `KXD_SALES_BOOKING_PROVIDER=test` first; certify points and idempotency.
5. Founder approves `KXD_SALES_BOOKING_LIVE=1` on staging; book one internal test event.
6. Confirm `sendUpdates: "none"` default in `google-booking-provider` until invite policy is approved.
7. Founder approves production flag + invite policy (`sendUpdates` change is a separate explicit change).
8. Train Cathy/Tyler: simulated vs test vs live behavior; attended vs booked points.

## Behaviors certified in code

- Idempotency key per lead + slot + staff user (duplicate submit returns existing booking).
- Slot conflict detection against active booking statuses + reserved starts.
- Timezone resolved per target calendar (`resolveGoogleCalendarTimezone`).
- Cancellation/reschedule fields on booking records (founder attended marking remains a separate UI gate per handoff).

## Not activated in this checkpoint

- No live calendar events created during isolated dev certification.
- No production OAuth rotation or refresh token changes.