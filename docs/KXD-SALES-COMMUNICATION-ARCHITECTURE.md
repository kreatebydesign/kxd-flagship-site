# Company-owned sales communication architecture

**Status:** Architecture only. No mailbox purchase, DNS, or OAuth in this phase.

## Requirements

- Individual branded identities (e.g. tyler@, cathy@, teresa@ on `@kreatebydesign.com`)
- Staff cannot receive client mail in personal inboxes
- Central founder oversight and thread history in KXD OS
- Role-scoped send permissions; no shared passwords

## Lowest-cost secure pattern (recommended)

**Option B — Workspace delegation + KXD OS send layer**

| Layer | Implementation | Est. cost |
|-------|----------------|-----------|
| Identity | Google Workspace users or aliases under existing KXD domain | Use existing Workspace plan (no new purchase in this phase) |
| Send | Service account / domain-wide delegation; KXD OS API sends on behalf of staff | Engineering time only |
| Inbound | `sales@kreatebydesign.com` group → Workspace routing; sync threads via Gmail API (future slice) | Engineering time |
| Storage | `client-communications` / future sales thread collection references Gmail `threadId` | $0 incremental |
| Staff UX | Staff sales workspace composes outbound; replies recorded in OS | $0 |

## Alternatives (not selected)

| Option | Notes |
|--------|--------|
| Full licensed mailbox per seller | Simplest UX; higher per-seat cost |
| Resend/transactional only | Weak inbound; not sufficient for relationship sales |
| Forward to personal Gmail | **Rejected** — violates client trust and oversight |

## Dev pattern

Mock transport + fixture threads until founder approves DNS/OAuth. No live send in certification.

## Approval gates before implementation

1. Founder selects Option B vs licensed mailboxes
2. Workspace admin delegation documented
3. Legal/privacy review for stored message bodies
4. Explicit authorization for production OAuth credentials