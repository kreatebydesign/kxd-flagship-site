# KXD Flagship platform adoption matrix

Documentation for Phase H. **No platform-wide production rollout** in the sales activation path.

Semantic tokens: `design-system/os/flagship/` (`kxd-flagship-primitives.css`, `kxd-flagship-components.css`). Preview gate: cookie `kxd_flagship_preview=1` / review hub API.

| Surface | Route prefix | Flagship preview | Notes |
|---------|--------------|------------------|-------|
| Today | `/admin/operations/today` | Conditional | Founder hybrid overrides |
| Work | `/admin/operations/work` | Not started | Keep classic until workstream prioritization |
| Clients | `/admin/clients` | Not started | CES paths separate |
| Sales | `/admin/sales` | Conditional | Commercial command |
| Opportunity Radar | `/admin/sales/discover` | Conditional | Ops page inherits preview shell |
| Leads | `/admin/sales/leads` | Conditional | Classic table under preview chrome |
| Meeting prep | `/admin/sales/meeting-prep/*` | Conditional | Brief layout certified |
| Finance | `/admin/operations/finance` | Not started | |
| Payroll | `/admin/operations/payroll` | Not started | |
| Team | `/admin/operations/team` | Not started | |
| Insights | `/admin/operations/insights` | Not started | |
| Settings | `/admin/settings` | Not started | |
| Staff sales (Cathy/Tyler) | `/admin/operations/staff/sales/*` | Conditional | Full subroute shells |
| Client portal | `/portal/*` | N/A | CES branding separate |
| Partner portal | `/portal/partner/*` | N/A | |

Certification hub: `/admin/operations/staff/oversight/sales-review` (engineering statuses, founder visual sign-off separate).