# Sales Intelligence — isolated local dev

Use only in the `feat/sales-intelligence-s1` worktree.

## Database

Do not symlink production `.env.local`. For isolated QA:

1. Create worktree `.env.local` (gitignored) with:

```
PAYLOAD_SQLITE_PATH=file:./storage/qa/sales-intelligence-s1.sqlite
KXD_SALES_DEV_ISOLATED=1
PAYLOAD_SECRET=<random dev-only secret>
```

2. Leave `DATABASE_URI` / `DATABASE_URL` unset so Payload uses SQLite with `push: true`.

## Synthetic users

```bash
npm run seed:sales-intelligence-dev
```

Credentials are written to `/tmp/kxd-sales-intelligence-dev-credentials.json` (not committed).

## Operational certification

```bash
npm run verify:sales-intelligence-s1-operational
```

## Booking modes

| Variable | Effect |
|----------|--------|
| (default) | Simulated bookings persist; no calendar; no meeting scoreboard points |
| `KXD_SALES_BOOKING_PROVIDER=test` | Test provider confirms booking; awards meeting points |
| `KXD_SALES_BOOKING_LIVE=1` | Live Google Calendar path (requires OAuth); do not enable in production without approval |

## Dev server

```bash
PORT=3001 npm run dev
```