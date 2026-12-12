# Sales Intelligence S1 — Implementation Notes

**Branch:** `feat/sales-intelligence-s1`  
**Commit:** `d2bef676` (local, not pushed)  
**Baseline:** `origin/main` @ `9ed52390`

## Verification

- `npm run verify:staff-sales-phase1`
- `npm run verify:staff-sales-financial-privacy`
- `npm run verify:sales-intelligence-s1-privacy`
- `npx tsc --noEmit`
- `npm run build`

## Local preview (dev)

Worktree path: `.worktrees/feat-sales-intelligence-s1`  
Default dev: `PORT=3001 npm run dev`

Staff routes require Payload login with `business_development_specialist` or `client_development_specialist` staff roles.

## Not activated

- Cathy production user, compensation payroll activation, live Google booking (`KXD_SALES_BOOKING_LIVE`), paid research providers, remote push/deploy.