# KXD OS product route coverage matrix

Generated: 2026-12-04T09:11:34.094Z

Approved reference: tag `kxd-signature-design-approved-20261203` (commit `d187e100`).

## Reconciled summary

| Category | Count |
|----------|------:|
| Page routes discovered | 215 |
| Legitimately excluded (marketing, Payload CMS) | 28 |
| Applicable product pages | 187 |
| **Composed + founder verified** | 5 |
| **Composed, pending visual QA** | 182 |
| Shell-only (bridge CSS — transitional) | 0 |
| Unmigrated | 0 |
| API route handlers (non-visual) | 365 |

Reconciliation: 215 classified rows = 215 pages.

Composed routes registry: `lib/design-system/product-composed-routes.ts`.

## Status definitions

- **composed-verified**: Bespoke product UI; Playwright capture matches approved standard.
- **composed-pending-visual**: Bespoke product UI; needs visual QA at 390/768/1440/1920.
- **shell-only**: Product shell only; legacy page markup + bridge CSS (not complete).
- **unmigrated**: No canonical shell or product tokens.
- **excluded**: Public marketing, Payload admin, or non-product surfaces.

## Matrix

| Route | Zone | Architecture | Roles | Status | Visual QA | Notes |
|-------|------|--------------|-------|--------|-----------|-------|
| `/` | public-marketing | other | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/about` | public-marketing | other | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/admin/[[...segments]]` | payload-cms | record-detail | admin | excluded | no | Payload CMS admin UI (not KXD OS product chrome) |
| `/admin/connect` | connect | other | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations` | founder-operations | overview-dashboard | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/accounts` | founder-operations | financial-workspace | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/audits` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/audits/[id]/report` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/audits/[id]/report/preview` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/automation` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/brain` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/brief` | founder-operations | activity-scheduling | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/client-command` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/client-command/[clientId]` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/client-command/[clientId]/commercial/agreements/[contractId]` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/client-command/[clientId]/direct-agreement/new` | founder-operations | form-editor | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/client-command/backfill` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/client-import` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/client-launch` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/client-provisioning` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/client-success` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/client-success/[clientId]` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/clients` | founder-operations | record-directory | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/clients/[id]` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/clients/launch` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/clients/launch/[draftId]` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/clients/launch/new` | founder-operations | form-editor | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/command` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/commercial-agreements` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/creative` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/creative/brand-kits/new` | founder-operations | form-editor | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/creative/campaigns/new` | founder-operations | form-editor | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/creative/flyers/new` | founder-operations | form-editor | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/creative/social/new` | founder-operations | form-editor | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/creative/videos/new` | founder-operations | form-editor | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/design-system/flagship-review` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/events` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/events/[id]` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/events/new` | founder-operations | form-editor | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/executive` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/focus` | founder-operations | activity-scheduling | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/founder` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/founder-intelligence` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/genesis` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/genesis/[id]` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/growth` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/infrastructure` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/infrastructure/[clientId]` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/integrations` | founder-operations | settings-preferences | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/integrations/[provider]` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/intelligence` | founder-operations | overview-dashboard | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/junior-creators` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/launch-qa` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/launch-qa/[clientId]` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/money-moves` | founder-operations | financial-workspace | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/onboarding` | founder-operations | settings-preferences | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/platform` | founder-operations | overview-dashboard | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/playbooks` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/playbooks/runs/[id]` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/portal-access` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/reels` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/reels/[id]` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/reels/new` | founder-operations | form-editor | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/reporting` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/reporting/[clientId]` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/reports` | founder-operations | record-directory | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/reports/[id]` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/reports/branded/[id]` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/reports/branded/[id]/preview` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/requests/new` | founder-operations | form-editor | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/research` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/review` | founder-operations | activity-scheduling | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/review-inbox` | founder-operations | activity-scheduling | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/review-inbox/[id]` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/review-inbox/[id]/pin-replay` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/settings` | founder-operations | settings-preferences | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff` | staff-operations | overview-dashboard | staff | composed-verified | yes | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/documents` | staff-operations | record-directory | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/documents/[documentId]` | staff-operations | record-detail | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/my-clients` | staff-operations | other | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/my-clients/[clientId]` | staff-operations | record-detail | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/my-time-pay` | staff-operations | other | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/my-work` | staff-operations | other | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/oversight` | staff-operations | other | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/oversight/documents` | staff-operations | record-directory | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/oversight/documents/[documentId]` | staff-operations | record-detail | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/oversight/documents/templates/[templateId]` | staff-operations | form-editor | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/oversight/documents/templates/new` | staff-operations | form-editor | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/oversight/sales-compensation` | staff-operations | other | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/oversight/sales-review` | staff-operations | other | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/oversight/workspace-review` | staff-operations | other | staff | composed-verified | yes | Bespoke product screen |
| `/admin/operations/staff/sales` | staff-operations | overview-dashboard | staff | composed-verified | yes | Bespoke product screen |
| `/admin/operations/staff/sales/[leadId]` | staff-operations | record-detail | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/sales/earnings` | staff-operations | financial-workspace | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/sales/follow-ups` | staff-operations | activity-scheduling | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/sales/meetings` | staff-operations | activity-scheduling | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/sales/performance` | staff-operations | other | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/sales/relationships` | staff-operations | other | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/sales/resources` | staff-operations | other | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/time` | staff-operations | activity-scheduling | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/welcome` | staff-operations | authentication | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/work/[workId]` | staff-operations | record-detail | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/staff/wrap-up` | staff-operations | other | staff | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/strategy` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/timeline` | founder-operations | activity-scheduling | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/timeline/[clientId]` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/today` | founder-operations | signature-screen | founder | composed-verified | yes | Bespoke product screen |
| `/admin/operations/tools/qr-generator` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/upgrade-requests` | founder-operations | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/work` | founder-operations | record-directory | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/operations/work/[clientId]` | founder-operations | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/sales` | commercial | signature-screen | founder | composed-verified | yes | Bespoke product screen |
| `/admin/sales/activities` | commercial | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/sales/contracts/[id]` | commercial | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/sales/conversion/[id]` | commercial | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/sales/discover` | commercial | other | founder | composed-pending-visual | no | Bespoke product screen |
| `/admin/sales/forecast` | commercial | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/sales/leads` | commercial | record-directory | founder | composed-pending-visual | no | Bespoke product screen |
| `/admin/sales/lifecycle` | commercial | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/sales/meeting-prep/[leadId]` | commercial | record-detail | founder | composed-pending-visual | no | Bespoke product screen |
| `/admin/sales/meeting-prep/[leadId]/cheat-sheet` | commercial | record-detail | founder | composed-pending-visual | no | Bespoke product screen |
| `/admin/sales/partners` | commercial | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/sales/proposals` | commercial | record-directory | founder | composed-pending-visual | no | Bespoke product screen |
| `/admin/sales/proposals/[id]` | commercial | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/sales/proposals/[id]/preview` | commercial | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/sales/proposals/new` | commercial | form-editor | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/sales/templates` | commercial | form-editor | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/training` | training | other | staff, founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/training/[pathSlug]` | training | record-detail | staff, founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/training/[pathSlug]/[lessonSlug]` | training | record-detail | staff, founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/work` | work-engine | record-directory | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/work/[workId]` | work-engine | record-detail | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/admin/work/scheduling` | work-engine | other | founder | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/contact` | public-marketing | other | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/contract/[publicToken]` | transactional | transactional-document | client | composed-pending-visual | no | Customer-facing document flow — product-family tokens, no OS rail |
| `/industries/construction` | public-marketing | other | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/industries/hospitality` | public-marketing | other | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/industries/motorsports` | public-marketing | other | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/insights` | public-marketing | other | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/insights/[slug]` | public-marketing | record-detail | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/investment` | public-marketing | other | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/junior-creators` | public-marketing | other | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/junior-creators/leads` | public-marketing | record-directory | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/junior-creators/login` | public-marketing | authentication | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/os` | public-marketing | other | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/platforms` | public-marketing | other | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/portal` | client-portal | other | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/[...slug]` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/activate` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/advisor` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/agreement` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/analytics` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/assets` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/calendar` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/calendar/[eventKey]` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/calendar/new` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/deliverables` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/executive-review` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/forgot-password` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/inventory` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/inventory/[id]` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/inventory/new` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/invoices` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/leads` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/leads/[inquiryKey]` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/login` | client-portal | authentication | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/meetings` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/onboarding` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/partner` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/partner/activate` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/partner/book` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/partner/earnings` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/partner/leads` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/partner/leads/[referralKey]` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/partner/network` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/partner/playbook` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/partner/submit-lead` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/partnership` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/partnership/leadership-report` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/portfolio` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/projects` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/reports` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/reports/[id]` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/requests` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/reset-password` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/resources` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/security/enroll` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/settings` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/settings/security` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/team` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/website-health` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/website-review` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/website-review/[requestId]` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/website-review/request` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/website-review/session/[revisionId]` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/website-workspace` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/website-workspace/[pageSlug]` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/website-workspace/requests/[requestId]` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/welcome` | client-portal | authentication | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/your-space` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/portal/your-space/[slug]` | client-portal | portal-experience | client, partner | composed-pending-visual | no | Canonical operations primitives (KxdPage, OpsBriefing, OperationsPageHero) |
| `/pricing` | public-marketing | other | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/primal-leadership-progress-print` | public-marketing | other | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/privacy-policy` | public-marketing | other | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/proposal/[publicToken]` | transactional | transactional-document | client | composed-pending-visual | no | Customer-facing document flow — product-family tokens, no OS rail |
| `/services` | public-marketing | other | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/services/[slug]` | public-marketing | record-detail | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/showroom/[clientSlug]` | public-marketing | record-detail | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/showroom/[clientSlug]/[vehicleSlug]` | public-marketing | record-detail | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/start-project` | public-marketing | other | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/terms-and-conditions` | public-marketing | other | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/website-audit` | public-marketing | other | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/website-audit/results/[id]` | public-marketing | record-detail | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/work` | public-marketing | record-directory | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/work/[slug]` | public-marketing | record-detail | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |

## Composed route registry

```
/admin/operations/staff/oversight/workspace-review
/admin/operations/staff/sales
/admin/operations/today
/admin/sales
/admin/sales/discover
/admin/sales/leads
/admin/sales/proposals
```
