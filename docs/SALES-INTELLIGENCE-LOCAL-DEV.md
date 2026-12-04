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

## Sign-in (local only)

This worktree uses **isolated SQLite**. Production accounts (for example `matt@kreatebydesign.com`) are **not** in this database and will fail login here. That is expected.

Use the seeded **local founder** account after `npm run seed:sales-intelligence-dev`:

- Email: `sales-dev+founder@kxd-sales-intelligence-verify.local`
- Password: read `/tmp/kxd-sales-intelligence-dev-credentials.json` on your Mac (not in git). Re-running the seed **rotates** passwords.

Quick checklist (no password printed):

```bash
npm run print:sales-intelligence-local-login
```

Then open [http://localhost:3001/admin/login](http://localhost:3001/admin/login). The login screen shows a **Local development only** notice when `KXD_SALES_DEV_ISOLATED=1`.

## Staff preview (Cathy / Tyler without re-login)

1. Sign in as local founder.
2. Open [http://localhost:3001/admin/operations/staff/oversight/sales-review](http://localhost:3001/admin/operations/staff/oversight/sales-review).
3. Use **Preview Cathy** or **Preview Tyler** (requires `admin.preview-staff`; founder dev user has it). Preview is **read-only**.
4. **Exit staff preview** or use the review hub to switch roles.

Optional: sign in directly as CDS/BDS dev users from the same credentials file for full (non-preview) staff sessions.

## Synthetic users

```bash
npm run seed:sales-intelligence-dev
```

Credentials are written to `/tmp/kxd-sales-intelligence-dev-credentials.json` (not committed).

## Visual database hygiene

Remove stray operational certification leads from the visual-review SQLite (keeps founder Today/Sales queues clean):

```bash
npm run clean:sales-intelligence-visual-cert-fixtures
npm run seed:sales-intelligence-visual-review
```

Operational checks that create fixtures should use:

```bash
npm run verify:sales-intelligence-s1-operational:cert
```

## Operational certification

```bash
npm run verify:sales-intelligence-s1-operational:cert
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