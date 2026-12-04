# KXD OS product route coverage matrix

Generated: 2026-12-04T07:45:01.541Z

Approved reference: tag `kxd-signature-design-approved-20261203` (commit `d187e100`).

## Reconciled summary

| Category | Count |
|----------|------:|
| Page routes discovered | 215 |
| Legitimately excluded (marketing, Payload CMS) | 15 |
| Applicable product pages | 200 |
| **Composed + founder verified** | 2 |
| **Composed, pending visual QA** | 5 |
| Shell-only (bridge CSS — transitional) | 122 |
| Unmigrated | 71 |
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

| Route | Zone | Roles | Status | Visual QA | Notes |
|-------|------|-------|--------|-----------|-------|
| `/` | public-marketing | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/about` | public-marketing | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/admin/[[...segments]]` | payload-cms | admin | excluded | no | Payload CMS admin UI (not KXD OS product chrome) |
| `/admin/connect` | connect | staff | unmigrated | no | Product staff shell; connect module markup transitional |
| `/admin/operations` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/accounts` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/audits` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/audits/[id]/report` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/audits/[id]/report/preview` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/automation` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/brain` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/brief` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/client-command` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/client-command/[clientId]` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/client-command/[clientId]/commercial/agreements/[contractId]` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/client-command/[clientId]/direct-agreement/new` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/client-command/backfill` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/client-import` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/client-launch` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/client-provisioning` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/client-success` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/client-success/[clientId]` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/clients` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/clients/[id]` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/clients/launch` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/clients/launch/[draftId]` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/clients/launch/new` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/command` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/commercial-agreements` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/creative` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/creative/brand-kits/new` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/creative/campaigns/new` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/creative/flyers/new` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/creative/social/new` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/creative/videos/new` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/design-system/flagship-review` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/events` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/events/[id]` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/events/new` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/executive` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/focus` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/founder` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/founder-intelligence` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/genesis` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/genesis/[id]` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/growth` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/infrastructure` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/infrastructure/[clientId]` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/integrations` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/integrations/[provider]` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/intelligence` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/junior-creators` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/launch-qa` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/launch-qa/[clientId]` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/money-moves` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/onboarding` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/platform` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/playbooks` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/playbooks/runs/[id]` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/portal-access` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/reels` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/reels/[id]` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/reels/new` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/reporting` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/reporting/[clientId]` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/reports` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/reports/[id]` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/reports/branded/[id]` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/reports/branded/[id]/preview` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/requests/new` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/research` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/review` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/review-inbox` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/review-inbox/[id]` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/review-inbox/[id]/pin-replay` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/settings` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/staff` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/documents` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/documents/[documentId]` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/my-clients` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/my-clients/[clientId]` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/my-time-pay` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/my-work` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/oversight` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/oversight/documents` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/oversight/documents/[documentId]` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/oversight/documents/templates/[templateId]` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/oversight/documents/templates/new` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/oversight/sales-compensation` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/oversight/sales-review` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/oversight/workspace-review` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/sales` | staff-operations | staff | composed-pending-visual | no |  |
| `/admin/operations/staff/sales/[leadId]` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/sales/earnings` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/sales/follow-ups` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/sales/meetings` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/sales/performance` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/sales/relationships` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/sales/resources` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/time` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/welcome` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/work/[workId]` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/staff/wrap-up` | staff-operations | staff | shell-only | no |  |
| `/admin/operations/strategy` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/timeline` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/timeline/[clientId]` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/today` | founder-operations | founder | composed-verified | yes |  |
| `/admin/operations/tools/qr-generator` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/upgrade-requests` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/work` | founder-operations | founder | shell-only | no |  |
| `/admin/operations/work/[clientId]` | founder-operations | founder | shell-only | no |  |
| `/admin/sales` | commercial | founder | composed-verified | yes |  |
| `/admin/sales/activities` | commercial | founder | shell-only | no |  |
| `/admin/sales/contracts/[id]` | commercial | founder | shell-only | no |  |
| `/admin/sales/conversion/[id]` | commercial | founder | shell-only | no |  |
| `/admin/sales/discover` | commercial | founder | composed-pending-visual | no |  |
| `/admin/sales/forecast` | commercial | founder | shell-only | no |  |
| `/admin/sales/leads` | commercial | founder | composed-pending-visual | no |  |
| `/admin/sales/lifecycle` | commercial | founder | shell-only | no |  |
| `/admin/sales/meeting-prep/[leadId]` | commercial | founder | composed-pending-visual | no |  |
| `/admin/sales/meeting-prep/[leadId]/cheat-sheet` | commercial | founder | shell-only | no |  |
| `/admin/sales/partners` | commercial | founder | shell-only | no |  |
| `/admin/sales/proposals` | commercial | founder | composed-pending-visual | no |  |
| `/admin/sales/proposals/[id]` | commercial | founder | shell-only | no |  |
| `/admin/sales/proposals/[id]/preview` | commercial | founder | shell-only | no |  |
| `/admin/sales/proposals/new` | commercial | founder | shell-only | no |  |
| `/admin/sales/templates` | commercial | founder | shell-only | no |  |
| `/admin/training` | training | staff, founder | shell-only | no |  |
| `/admin/training/[pathSlug]` | training | staff, founder | shell-only | no |  |
| `/admin/training/[pathSlug]/[lessonSlug]` | training | staff, founder | shell-only | no |  |
| `/admin/work` | work-engine | founder | shell-only | no |  |
| `/admin/work/[workId]` | work-engine | founder | shell-only | no |  |
| `/admin/work/scheduling` | work-engine | founder | shell-only | no |  |
| `/contact` | public-marketing | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/contract/[publicToken]` | transactional | client | unmigrated | no | Customer-facing document flow — product-family tokens, no OS rail |
| `/industries/construction` | other | mixed | unmigrated | no |  |
| `/industries/hospitality` | other | mixed | unmigrated | no |  |
| `/industries/motorsports` | other | mixed | unmigrated | no |  |
| `/insights` | public-marketing | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/insights/[slug]` | public-marketing | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/investment` | other | mixed | unmigrated | no |  |
| `/junior-creators` | public-marketing | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/junior-creators/leads` | public-marketing | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/junior-creators/login` | public-marketing | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/os` | other | mixed | unmigrated | no |  |
| `/platforms` | other | mixed | unmigrated | no |  |
| `/portal` | client-portal | client, partner | unmigrated | no |  |
| `/portal/[...slug]` | client-portal | client, partner | unmigrated | no |  |
| `/portal/activate` | client-portal | client, partner | unmigrated | no |  |
| `/portal/advisor` | client-portal | client, partner | unmigrated | no |  |
| `/portal/agreement` | client-portal | client, partner | unmigrated | no |  |
| `/portal/analytics` | client-portal | client, partner | unmigrated | no |  |
| `/portal/assets` | client-portal | client, partner | unmigrated | no |  |
| `/portal/calendar` | client-portal | client, partner | unmigrated | no |  |
| `/portal/calendar/[eventKey]` | client-portal | client, partner | unmigrated | no |  |
| `/portal/calendar/new` | client-portal | client, partner | unmigrated | no |  |
| `/portal/deliverables` | client-portal | client, partner | unmigrated | no |  |
| `/portal/executive-review` | client-portal | client, partner | unmigrated | no |  |
| `/portal/forgot-password` | client-portal | client, partner | unmigrated | no |  |
| `/portal/inventory` | client-portal | client, partner | unmigrated | no |  |
| `/portal/inventory/[id]` | client-portal | client, partner | unmigrated | no |  |
| `/portal/inventory/new` | client-portal | client, partner | unmigrated | no |  |
| `/portal/invoices` | client-portal | client, partner | unmigrated | no |  |
| `/portal/leads` | client-portal | client, partner | unmigrated | no |  |
| `/portal/leads/[inquiryKey]` | client-portal | client, partner | unmigrated | no |  |
| `/portal/login` | client-portal | client, partner | unmigrated | no |  |
| `/portal/meetings` | client-portal | client, partner | unmigrated | no |  |
| `/portal/onboarding` | client-portal | client, partner | unmigrated | no |  |
| `/portal/partner` | client-portal | client, partner | unmigrated | no |  |
| `/portal/partner/activate` | client-portal | client, partner | unmigrated | no |  |
| `/portal/partner/book` | client-portal | client, partner | unmigrated | no |  |
| `/portal/partner/earnings` | client-portal | client, partner | unmigrated | no |  |
| `/portal/partner/leads` | client-portal | client, partner | unmigrated | no |  |
| `/portal/partner/leads/[referralKey]` | client-portal | client, partner | unmigrated | no |  |
| `/portal/partner/network` | client-portal | client, partner | unmigrated | no |  |
| `/portal/partner/playbook` | client-portal | client, partner | unmigrated | no |  |
| `/portal/partner/submit-lead` | client-portal | client, partner | unmigrated | no |  |
| `/portal/partnership` | client-portal | client, partner | unmigrated | no |  |
| `/portal/partnership/leadership-report` | client-portal | client, partner | unmigrated | no |  |
| `/portal/portfolio` | client-portal | client, partner | unmigrated | no |  |
| `/portal/projects` | client-portal | client, partner | unmigrated | no |  |
| `/portal/reports` | client-portal | client, partner | unmigrated | no |  |
| `/portal/reports/[id]` | client-portal | client, partner | unmigrated | no |  |
| `/portal/requests` | client-portal | client, partner | unmigrated | no |  |
| `/portal/reset-password` | client-portal | client, partner | unmigrated | no |  |
| `/portal/resources` | client-portal | client, partner | unmigrated | no |  |
| `/portal/security/enroll` | client-portal | client, partner | unmigrated | no |  |
| `/portal/settings` | client-portal | client, partner | unmigrated | no |  |
| `/portal/settings/security` | client-portal | client, partner | unmigrated | no |  |
| `/portal/team` | client-portal | client, partner | unmigrated | no |  |
| `/portal/website-health` | client-portal | client, partner | unmigrated | no |  |
| `/portal/website-review` | client-portal | client, partner | unmigrated | no |  |
| `/portal/website-review/[requestId]` | client-portal | client, partner | unmigrated | no |  |
| `/portal/website-review/request` | client-portal | client, partner | unmigrated | no |  |
| `/portal/website-review/session/[revisionId]` | client-portal | client, partner | unmigrated | no |  |
| `/portal/website-workspace` | client-portal | client, partner | unmigrated | no |  |
| `/portal/website-workspace/[pageSlug]` | client-portal | client, partner | unmigrated | no |  |
| `/portal/website-workspace/requests/[requestId]` | client-portal | client, partner | unmigrated | no |  |
| `/portal/welcome` | client-portal | client, partner | unmigrated | no |  |
| `/portal/your-space` | client-portal | client, partner | unmigrated | no |  |
| `/portal/your-space/[slug]` | client-portal | client, partner | unmigrated | no |  |
| `/pricing` | other | mixed | unmigrated | no |  |
| `/primal-leadership-progress-print` | other | mixed | unmigrated | no |  |
| `/privacy-policy` | other | mixed | unmigrated | no |  |
| `/proposal/[publicToken]` | transactional | client | unmigrated | no | Customer-facing document flow — product-family tokens, no OS rail |
| `/services` | public-marketing | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/services/[slug]` | public-marketing | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/showroom/[clientSlug]` | public-marketing | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/showroom/[clientSlug]/[vehicleSlug]` | public-marketing | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/start-project` | other | mixed | unmigrated | no |  |
| `/terms-and-conditions` | other | mixed | unmigrated | no |  |
| `/website-audit` | other | mixed | unmigrated | no |  |
| `/website-audit/results/[id]` | other | mixed | unmigrated | no |  |
| `/work` | public-marketing | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |
| `/work/[slug]` | public-marketing | public | excluded | no | Kreate marketing site — out of KXD OS product unification scope |

## Composed route registry

```
/admin/operations/staff/sales
/admin/operations/today
/admin/sales
/admin/sales/discover
/admin/sales/leads
/admin/sales/proposals
```
