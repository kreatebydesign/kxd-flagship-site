# KXD OS product route coverage matrix

Generated: 2026-12-04T07:27:58.611Z

Approved reference: tag `kxd-signature-design-approved-20261203` (commit `d187e100`).

## Summary

| Metric | Count |
|--------|------:|
| Routes discovered | 215 |
| Signature screens (visual verified) | 2 |
| Product shell, legacy page (bridge) | 127 |
| Unmigrated | 59 |

Isolated dev (`KXD_SALES_DEV_ISOLATED=1`) activates `html.kxd-product-experience` by default.

## Matrix

| Route | Shell | Roles | Page tier | Status | Visual QA | Notes |
|-------|-------|-------|-----------|--------|-----------|-------|
| `/` | public-site | public | legacy | out-of-scope | no |  |
| `/about` | public-site | public | legacy | out-of-scope | no |  |
| `/admin/[[...segments]]` | payload-admin | admin | n/a | out-of-scope | no | Payload CMS admin |
| `/admin/connect` | other | staff | legacy | unmigrated | no | Standalone connect chrome; not yet on product tokens |
| `/admin/operations` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/accounts` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/audits` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/audits/[id]/report` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/audits/[id]/report/preview` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/automation` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/brain` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/brief` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/client-command` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/client-command/[clientId]` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/client-command/[clientId]/commercial/agreements/[contractId]` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/client-command/[clientId]/direct-agreement/new` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/client-command/backfill` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/client-import` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/client-launch` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/client-provisioning` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/client-success` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/client-success/[clientId]` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/clients` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/clients/[id]` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/clients/launch` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/clients/launch/[draftId]` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/clients/launch/new` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/command` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/commercial-agreements` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/creative` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/creative/brand-kits/new` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/creative/campaigns/new` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/creative/flyers/new` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/creative/social/new` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/creative/videos/new` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/design-system/flagship-review` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/events` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/events/[id]` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/events/new` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/executive` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/focus` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/founder` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/founder-intelligence` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/genesis` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/genesis/[id]` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/growth` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/infrastructure` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/infrastructure/[clientId]` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/integrations` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/integrations/[provider]` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/intelligence` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/junior-creators` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/launch-qa` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/launch-qa/[clientId]` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/money-moves` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/onboarding` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/platform` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/playbooks` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/playbooks/runs/[id]` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/portal-access` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/reels` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/reels/[id]` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/reels/new` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/reporting` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/reporting/[clientId]` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/reports` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/reports/[id]` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/reports/branded/[id]` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/reports/branded/[id]/preview` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/requests/new` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/research` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/review` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/review-inbox` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/review-inbox/[id]` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/review-inbox/[id]/pin-replay` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/settings` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/staff` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/documents` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/documents/[documentId]` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/my-clients` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/my-clients/[clientId]` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/my-time-pay` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/my-work` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/oversight` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/oversight/documents` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/oversight/documents/[documentId]` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/oversight/documents/templates/[templateId]` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/oversight/documents/templates/new` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/oversight/sales-compensation` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/oversight/sales-review` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/oversight/workspace-review` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/sales` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/sales/[leadId]` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/sales/earnings` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/sales/follow-ups` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/sales/meetings` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/sales/performance` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/sales/relationships` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/sales/resources` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/time` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/welcome` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/work/[workId]` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/staff/wrap-up` | product-staff | staff | signature-bridge | shell-only | no |  |
| `/admin/operations/strategy` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/timeline` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/timeline/[clientId]` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/today` | product-founder-operations | founder | signature-screen | verified | yes |  |
| `/admin/operations/tools/qr-generator` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/upgrade-requests` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/work` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/operations/work/[clientId]` | product-founder-operations | founder | signature-bridge | shell-only | no |  |
| `/admin/sales` | product-sales | founder | signature-screen | verified | yes |  |
| `/admin/sales/activities` | product-sales | founder | signature-bridge | shell-only | no |  |
| `/admin/sales/contracts/[id]` | product-sales | founder | signature-bridge | shell-only | no |  |
| `/admin/sales/conversion/[id]` | product-sales | founder | signature-bridge | shell-only | no |  |
| `/admin/sales/discover` | product-sales | founder | signature-bridge | shell-only | no | ProductSalesPageShell; table uses signature tokens |
| `/admin/sales/forecast` | product-sales | founder | signature-bridge | shell-only | no |  |
| `/admin/sales/leads` | product-sales | founder | signature-bridge | shell-only | no |  |
| `/admin/sales/lifecycle` | product-sales | founder | signature-bridge | shell-only | no |  |
| `/admin/sales/meeting-prep/[leadId]` | product-sales | founder | signature-bridge | shell-only | no |  |
| `/admin/sales/meeting-prep/[leadId]/cheat-sheet` | product-sales | founder | signature-bridge | shell-only | no |  |
| `/admin/sales/partners` | product-sales | founder | signature-bridge | shell-only | no |  |
| `/admin/sales/proposals` | product-sales | founder | signature-bridge | shell-only | no |  |
| `/admin/sales/proposals/[id]` | product-sales | founder | signature-bridge | shell-only | no |  |
| `/admin/sales/proposals/[id]/preview` | product-sales | founder | signature-bridge | shell-only | no |  |
| `/admin/sales/proposals/new` | product-sales | founder | signature-bridge | shell-only | no |  |
| `/admin/sales/templates` | product-sales | founder | signature-bridge | shell-only | no |  |
| `/admin/training` | product-training | staff, founder | legacy | shell-only | no |  |
| `/admin/training/[pathSlug]` | product-training | staff, founder | legacy | shell-only | no |  |
| `/admin/training/[pathSlug]/[lessonSlug]` | product-training | staff, founder | legacy | shell-only | no |  |
| `/admin/work` | product-work | founder | signature-bridge | shell-only | no |  |
| `/admin/work/[workId]` | product-work | founder | signature-bridge | shell-only | no |  |
| `/admin/work/scheduling` | product-work | founder | signature-bridge | shell-only | no |  |
| `/contact` | public-site | public | legacy | out-of-scope | no |  |
| `/contract/[publicToken]` | transactional | client | legacy | unmigrated | no |  |
| `/industries/construction` | public-site | public | legacy | out-of-scope | no |  |
| `/industries/hospitality` | public-site | public | legacy | out-of-scope | no |  |
| `/industries/motorsports` | public-site | public | legacy | out-of-scope | no |  |
| `/insights` | public-site | public | legacy | out-of-scope | no |  |
| `/insights/[slug]` | public-site | public | legacy | out-of-scope | no |  |
| `/investment` | public-site | public | legacy | out-of-scope | no |  |
| `/junior-creators` | public-site | public | legacy | out-of-scope | no |  |
| `/junior-creators/leads` | public-site | public | legacy | out-of-scope | no |  |
| `/junior-creators/login` | auth | unauthenticated | legacy | unmigrated | no |  |
| `/os` | public-site | public | legacy | out-of-scope | no |  |
| `/platforms` | public-site | public | legacy | out-of-scope | no |  |
| `/portal` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/[...slug]` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/activate` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/advisor` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/agreement` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/analytics` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/assets` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/calendar` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/calendar/[eventKey]` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/calendar/new` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/deliverables` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/executive-review` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/forgot-password` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/inventory` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/inventory/[id]` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/inventory/new` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/invoices` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/leads` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/leads/[inquiryKey]` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/login` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/meetings` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/onboarding` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/partner` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/partner/activate` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/partner/book` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/partner/earnings` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/partner/leads` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/partner/leads/[referralKey]` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/partner/network` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/partner/playbook` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/partner/submit-lead` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/partnership` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/partnership/leadership-report` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/portfolio` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/projects` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/reports` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/reports/[id]` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/requests` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/reset-password` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/resources` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/security/enroll` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/settings` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/settings/security` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/team` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/website-health` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/website-review` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/website-review/[requestId]` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/website-review/request` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/website-review/session/[revisionId]` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/website-workspace` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/website-workspace/[pageSlug]` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/website-workspace/requests/[requestId]` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/welcome` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/your-space` | portal | client, partner | legacy | unmigrated | no |  |
| `/portal/your-space/[slug]` | portal | client, partner | legacy | unmigrated | no |  |
| `/pricing` | public-site | public | legacy | out-of-scope | no |  |
| `/primal-leadership-progress-print` | public-site | public | legacy | out-of-scope | no |  |
| `/privacy-policy` | public-site | public | legacy | out-of-scope | no |  |
| `/proposal/[publicToken]` | transactional | client | legacy | unmigrated | no |  |
| `/services` | public-site | public | legacy | out-of-scope | no |  |
| `/services/[slug]` | public-site | public | legacy | out-of-scope | no |  |
| `/showroom/[clientSlug]` | public-site | public | legacy | out-of-scope | no |  |
| `/showroom/[clientSlug]/[vehicleSlug]` | public-site | public | legacy | out-of-scope | no |  |
| `/start-project` | public-site | public | legacy | out-of-scope | no |  |
| `/terms-and-conditions` | public-site | public | legacy | out-of-scope | no |  |
| `/website-audit` | public-site | public | legacy | out-of-scope | no |  |
| `/website-audit/results/[id]` | public-site | public | legacy | out-of-scope | no |  |
| `/work` | public-site | public | legacy | out-of-scope | no |  |
| `/work/[slug]` | public-site | public | legacy | out-of-scope | no |  |

## Interpretation

- **verified**: Founder-approved signature screen with Playwright capture in isolated dev.
- **shell-only**: Canonical product shell + legacy bridge CSS; page markup not yet bespoke.
- **unmigrated**: No product shell or tokens on this surface yet.

Do not claim application-wide completion while unmigrated routes remain.