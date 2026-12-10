# Product foundation — founder delivery

Base: `ab60bbb2` signature tokens → latest commit on `feat/sales-intelligence-s1`.

## URLs (isolated dev, port 3001)

| Surface | URL |
|--------|-----|
| Today | http://localhost:3001/admin/operations/today |
| Sales | http://localhost:3001/admin/sales |
| Opportunity detail (example) | http://localhost:3001/admin/sales?focus={leadId} |

`npm run dev:isolated-sales` · credentials `/tmp/kxd-sales-intelligence-dev-credentials.json`

## Screenshots

`storage/qa/product-foundation-visual/2026-12-04T07-21-06-192Z/` (1440 / 390 / 768 / 1920)

Re-capture: `QA_BASE_URL=http://localhost:3001 npm run capture:product-foundation-qa`

## Signature foundation (this pass)

- **Shell:** Search, Create, Activity (command palette + quick create + activity center), notifications inbox, Settings, Integrations, sign out; mobile drawer with focus + Escape.
- **Typography:** Contemporary UI sans for page titles (no display serif on dashboards).
- **Today:** Factual day sentence, metric grid, ~65/35 attention vs schedule, calendar-unavailable vs empty schedule.
- **Sales:** Pipeline bars from live sections, follow-ups, team open counts, search + stage filter, expanded opportunity table, slide-over detail with full `OpportunityCard` actions (`?focus=` preserved).
- **Review data:** Radar operational cert fixtures tagged `OPERATIONAL_CERT:` in `evidenceSummary` (not business-name filtering).

## Verification (2026-12-04)

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | Pass |
| `verify:flagship-runtime-default` | Pass |
| `verify:commercial-workflow-e2e` | Pass |

## Limitations

- Scope remains **Today + Sales + shell** only.
- Opportunity panel reuses legacy `OpportunityCard` logic (styled for product); not a separate data layer.
- Global overlays (search/create/activity) use existing executive workspace hosts; notification drawer copy is still legacy inbox language when opened.
- Design quality requires founder visual approval; passing tests ≠ approval.