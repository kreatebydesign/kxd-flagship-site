# Primal Strategic Master Agreement v4.0 — Founder review package

**Purpose:** Qualified attorney and founder review. Internal only. Not for client distribution, signing, or Stripe mutation.

**Status (restored 2026-12-04):** Implementation intact on branch `chore/payroll-release-20261201`. Verification **11/11**. `portalReviewEnabled: false`, `signingConfigured: false`.

---

## A. Where to read the full agreement

| Artifact | Absolute path |
|----------|-----------------|
| **Canonical legal markdown (counsel source)** | `/Users/kxd/Desktop/!WORKSPACE/Kreate by Design/04-Website/kxd-os-primary/docs/legal-sources/primal-strategic-agreement-v4.md` |
| **Runtime mirror (must stay in sync with markdown)** | `lib/strategic-master-agreement/primal-v4-content.ts` |
| **Downloadable PDF (last certified render)** | `storage/qa-screenshots/primal-strategic-agreement/primal-strategic-agreement-v4-internal-review.pdf` |
| **Regenerate PDF (local, admin auth)** | `GET /api/admin/operations/strategic-agreement/1/pdf` after `npm run dev` and admin login |
| **Founder review UI** | http://localhost:3000/admin/operations/client-command/1/commercial/strategic-agreement/1 |

**Document hash (client-facing composed text):** `4f72888a97bc3ea85bd58574d4d0baf27cb8db75252b66893d68b26d58e56de8`  
**Legal source SHA-256:** `3004d8ddbedf92ddffb9f823c88b57ec75876d237c04dae607238e3d0aa47f6f`

The markdown file contains **Articles 1–12**, **Schedules A–G**, **pre-execution reconciliation**, and **execution block** (marked not for signature until review complete). Do not paraphrase for counsel; edit markdown first, then sync `primal-v4-content.ts`, then re-seed local contract only.

---

## B. Commercial summary (verified in package; not new terms)

| Item | Value | Clause reference |
|------|--------|------------------|
| Annual strategic partnership | USD $24,000 | Art. 2; Sched. F |
| Initial term | 2026-11-25 → 2027-11-24 | Art. 2 |
| First installment | $12,000 — **paid** (Stripe invoice **PRIMAL-0024**, `in_1UfiTjH7v7C2pv8kPp1njRAa`) | Art. 2; Sched. F |
| Second installment | $12,000 due **2027-05-25** — Stripe **draft only** (`in_1UitzyH7v7C2pv8kx5wFVxTo`), not issued | Art. 2; Sched. F |
| Proposed invoice accommodations | **$6,250** total (JMENWKFQ-0021 $1,750 + PRIMAL-0022 $4,500) — **conditional on mutual execution** | Sched. F |
| Google Ads management fee | Included for existing authorized campaigns **initial term** | Sched. F |
| Advertising spend | **$60/day**, paid by Client; changes require approval | Sched. F |
| Initial dev allocation | Up to **120 hours** (first six months) | Sched. B |
| Portal / signing | **Disabled** in seeded package | OS flags only (not legal text) |

**Pinned calendar (do not duplicate in OS records):** Production executive note id **3** (client id 1) — authoritative milestone calendar per `lib/strategic-master-agreement/primal-founder-account.ts`.

---

## C. Outstanding legal and commercial decisions (10 blockers + bracketed terms)

These are **preserved in product** as `legalReviewBlockers` and must be resolved before execution. Founder and counsel decide; OS does not auto-fill.

| # | Decision | Primary clause references |
|---|----------|----------------------------|
| 1 | Exact registered legal entities (KXD and Primal) | Art. 1 `[KXD full legal entity…]` `[Primal full legal entity…]` |
| 2 | Governing law and exclusive venue | Art. 12 `[mutually agreed jurisdiction, counsel review]` |
| 3 | Second six-month development allocation | Sched. B `[confirm before execution]` |
| 4 | Historical Driver Portal commitments vs 120-hour allocation | Sched. B (reconciliation paragraphs) |
| 5 | Included software inventory and approved feature list | Sched. B `[attach approved inventory…]`; Sched. D (confirm inventory / prior rights) |
| 6 | Liability, indemnity, collection, privacy, nonrecourse (counsel) | Art. 8 `[Counsel to confirm…]`; Art. 9 `[Counsel to review…]`; Art. 10 interest `[rate…]`; Art. 12 nonrecourse |
| 7 | Data processing obligations and DPA timing | Sched. E (DPA before affected processing); Art. 6 |
| 8 | Historical IP and license commitments | Art. 5; Sched. C–D; Sched. B preserved commitments; pre-execution block |
| 9 | Meetings and reporting cadence months 7–12 | Sched. A `[confirm]` |
| 10 | Notice addresses and authorized representatives | Art. 3 `[identify by name or role]`; Art. 12 `[confirm addresses and notice emails]` |

**Additional brackets (not separate blockers but required before signature):** Sched. B unused hours / carryover / client delays `[confirm]`; Sched. G entity confirmation for Atlanta; execution block entity blanks.

**Pre-execution reconciliation (Art. meta + dedicated section):** Complete entities, venue, second-period dev and meeting allocation, historical hours and Driver Portal, feature inventory, prior ownership/license, counsel review of liability/indemnity/collection/privacy/nonrecourse, confirm whether earlier signed agreement needs express amendment.

---

## D. Monthly service obligations and exclusions

**Included (within agreed capacity)** — Sched. A: website management, maintenance, development, security, performance, technical and on-page SEO, indexing, analytics, CRO, lead gen, digital creative direction, approved promotions, landing pages, campaign support; support for existing admin systems and digital growth planning; reasonable preliminary Florida expansion research/positioning; **two strategic meetings/month** and **monthly performance reports (first six months)**; Google Ads per Sched. F.

**Explicitly not guaranteed** — Art. 3: revenue, rankings, leads, advertising returns.

**Requires separate approval unless already promised** — Sched. A: new standalone products, extensive integrations, substantial redevelopment; Sched. F: materially expanded campaigns, new locations, other ad platforms; Sched. G: substantial P1 launch, dedicated ads, registration/payment deployment, software implementation, migration, training, ongoing support (location addendum).

**Not included / excluded by default** — Sched. B: advanced telemetry, lap analytics, tire tracking, service history, storage management (unless previously committed); additional work beyond allocation (written scope and pricing). Sched. E: motorsports instruction, medical advice, safety certification; insurance until verified and agreed. Art. 4: emergency SLA unless separate written terms.

**Cadence gap (founder decision):** Months 7–12 meeting/reporting frequency unresolved (Sched. A).

---

## E. Custom development scope and future development

| Topic | Provision |
|-------|-----------|
| First six months | Up to 120 hours dedicated development with transparent tracking | Sched. B |
| Second six months | `[confirm before execution]` | Sched. B |
| Driver Portal | Listed functional commitments subject to documented prior scope and feature inventory | Sched. B |
| Defect correction | Not automatically charged against new dev capacity | Sched. B |
| Time accounting | Distinguish dedicated engineering, routine services, defect correction, internal product investment; meetings not deducted unless agreed | Sched. B |
| Change control | Material changes: written approval, deliverables, fees, dependencies, acceptance; change order states included vs billed vs KXD product investment | Art. 3 |
| Future modules | Core / Professional / Enterprise editions, optional modules — separate written commercial terms | Sched. D |
| Post-term | Ongoing hosted access requires renewal or separate license | Sched. D; Art. 11 |

**Governance categories in OS package** (tracking only): existing contractual commitment, routine maintenance, defect correction, included engineering, KXD proprietary product investment, additional client-specific development, premium software capability, additional location implementation.

---

## F. Intellectual property and licensing

| Topic | Summary | Reference |
|-------|---------|-----------|
| Client retains | Brands, business materials, data, paid-for client-exclusive creative (excluding embedded KXD Technology and third-party materials) | Sched. C |
| KXD Technology | Pre-existing and newly developed proprietary software, architecture, reusable modules, frameworks, methods, including created during funded work | Sched. C |
| Assignment to KXD | To extent rights would vest in Client, Client assigns to KXD on execution, excluding Client materials and previously vested rights not identified for transfer | Sched. C |
| KXD commercialization | May license/sell generalized technology worldwide including to other motorsports businesses **without** Client confidential info, identifiable data, trademarks, or exclusive creative | Sched. C |
| No implied exclusivity | No MFN, royalties, equity, veto, ROFR, ownership from feedback/funding/pilot | Sched. C |
| License during term | Nonexclusive, nontransferable internal use for agreed Primal OS and Driver Portal — authorized entity and **existing Atlanta operations** | Sched. D |
| Restrictions | No resale, sublicensing, franchise deployment, unauthorized copying, source access (subject to law) | Sched. D |
| Promised functionality | May not be withdrawn or moved behind new paywall | Sched. D |
| Source / acquisition | Separate signed agreement only | Sched. D; Art. 5 |
| Transition | No implied source transfer; export and transition per Art. 11 | Art. 11; Sched. D |

---

## G. Invoice accommodation language (exact commercial intent)

From **Schedule F** (upon mutual execution and verification of first installment receipt):

- Waive unpaid **JMENWKFQ-0021** — **$1,750** (Black Friday landing page and advertising setup).
- Waive unpaid **PRIMAL-0022** — **$4,500** (Stripe integration).
- **Combined $6,250**, subject to verifying invoice status and applicable accounting treatment.
- One-time accommodation; not admission of error; not precedent.
- **No fictitious payment or double credit.**

**Founder action:** Accommodations are **proposed in draft only**. Do not void or credit Stripe invoices until execution and explicit operational approval.

---

## H. Renewal, termination, transition, and payment

| Topic | Summary | Reference |
|-------|---------|-----------|
| Renewal | No auto-renewal; mutual written agreement; review target **2027-10-25**, decision target **2027-11-10** | Art. 2 |
| Second installment | Due **2027-05-25**; not contingent on renewal or strategic review; review/invoice scheduling **2027-05-10** does not create cancellation right | Art. 2 |
| Termination for convenience | Not permitted during fixed term without mutual written consent | Art. 10 |
| Material breach | 30-day cure | Art. 10 |
| Nonpayment | Suspend after 10 business days’ notice and cure opportunity (undisputed) | Art. 10 |
| Data leverage | KXD will not withhold lawful exportable Client data as leverage | Art. 10 |
| Billing disputes | Prompt notice, specific grounds; pay undisputed amounts | Art. 10 |
| Transition | Reasonable data export; 30-day export request window; transition assistance at approved rates | Art. 11 |
| Liability cap | **$24,000 aggregate** for initial term (not per claim) | Art. 8 |

---

## I. Risk review — inconsistencies, unintended commitments, missing protections

**For counsel and founder judgment (not resolved here):**

1. **Driver Portal breadth vs hour cap** — Schedule B lists extensive portal obligations while capping first-six-month engineering at 120 hours unless historical commitments are carved out. Reconciliation required before signature.
2. **Florida / P1 language** — Sched. A includes expansion research; Sched. G limits deployment without addendum. Ensure marketing does not imply P1 is in scope.
3. **Assignment of KXD Technology** — Strong assignment on execution; confirm compatibility with any prior grants or perpetual rights (Sched. D flags this).
4. **Liability cap equals single year’s fee** — Art. 8 limits aggregate liability to $24,000 including indemnity defense costs; confirm adequacy for data, IP, and motorsports operational risk split in Art. 9.
5. **Stripe narrative in Art. 2** — References specific paid invoice PRIMAL-0024 as satisfying first installment; confirm this matches intended legal characterization vs accommodation wording in Sched. F.
6. **Accommodation timing** — Tied to “mutual execution” and verification of first payment; operational sequence must avoid double benefit or accounting mismatch.
7. **Google Ads “included”** — Management fee waived initial term only; spend is Client-paid; expanded scope needs approval — confirm Client understands post-term management pricing is open.
8. **Insurance** — Sched. E explicitly disclaims representation until verified; align with indemnity Art. 9 bracket.
9. **AI / automation** — Human review required for eligibility, safety, financial decisions; training restriction on Client data stated.
10. **No personal guarantee** — Art. 1; nonrecourse Art. 12 — confirm entity signatories.

---

## J. Proposed Stripe invoice treatment (approval required — no action taken)

| Stripe object | Current OS classification | Proposed treatment after founder + counsel approval |
|---------------|---------------------------|-----------------------------------------------------|
| **PRIMAL-0024** (`in_1UfiTjH7v7C2pv8kPp1njRAa`) | Paid / verified first $12,000 | Reference in executed agreement as first installment; no duplicate recording |
| **Draft** (`in_1UitzyH7v7C2pv8kx5wFVxTo`) | Draft, not issued | **Do not finalize or auto-charge** until May 2027 operational gate; planned issuance date **2027-05-10**, due **2027-05-25** per package |
| **JMENWKFQ-0021** ($1,750 open) | Open — accommodation pending | On execution only: void/waive per Sched. F after verification (founder + accounting approval) |
| **PRIMAL-0022** ($4,500 open) | Open — accommodation pending | Same as above |

**Explicit prohibitions (current session):** No Stripe API writes, no invoice finalization, no customer communications, no production Neon seed.

---

## K. Local restoration checkpoint

| Item | Value |
|------|--------|
| Branch | `chore/payroll-release-20261201` |
| Commits | `16e668fc` (implementation checkpoint), `e26900c9` (handoff SHA) |
| SQLite client | id **1** `primal-motorsports` |
| SQLite contract | id **1**, `agreement_source=strategic-master-agreement`, status `internal-review` |
| Dev server | `npm run dev` → port **3000** |
| Verify | `npm run verify:primal-strategic-agreement` → **11/11** |
| Route check | Admin URL returns **307** → login (expected unauthenticated) |

**Re-seed only if package text changes:**

```bash
npm run ensure:primal-strategic-local-client
npm run seed:primal-strategic-agreement
```

---

## L. Future integration with certified KXD OS (production) branch — do not merge now

This work lives on **`chore/payroll-release-20261201`** with unrelated payroll WIP. **Do not merge** into production-certified `main` until deliberately scoped.

**Additive integration surface (for future PR planning):**

- `lib/strategic-master-agreement/*` (types, v4 content, compose, hash, PDF, seed, load)
- `docs/legal-sources/primal-strategic-agreement-v4.md` (+ README)
- `payload/collections/Contracts.ts` — `agreementSource: strategic-master-agreement`
- `lib/proposal-lifecycle/types.ts` — `CommercialTermsSource` extension
- `lib/proposal-lifecycle/resolve-client-facing-agreement-body.ts`
- Admin route `.../commercial/strategic-agreement/[contractId]/`
- Portal route `portal/strategic-agreement` (keep disabled until flags set)
- APIs: `app/api/admin/operations/strategic-agreement/.../pdf`, portal PDF
- UI: `components/strategic-agreement/*`, `CommercialAgreementDetail` link
- npm scripts: `ensure:primal-strategic-local-client`, `seed:primal-strategic-agreement`, `verify:primal-strategic-agreement`

**Pre-production gates:** Run full `npm run build`, verify script, counsel-approved text sync, founder approval for `portalReviewEnabled` and `signingConfigured`, production seed plan (Neon) separate from local SQLite, Stripe accommodation playbook approved, typed e-sign path re-certified on target branch, no duplicate executive note id 3.

**Conflict awareness:** Same branch carries Tyler payroll scripts and executive-today WIP — split or cherry-pick strategic-agreement commits when integrating to certified branch.

---

## M. Attorney review checklist

- [ ] Read `docs/legal-sources/primal-strategic-agreement-v4.md` end to end
- [ ] Compare to any prior Primal signed agreements (Sched. B preservation clause)
- [ ] Resolve all Section C decisions and brackets
- [ ] Review liability cap, indemnity, and motorsports operational split
- [ ] Confirm DPA necessity and subprocessors
- [ ] Confirm entity names, notice, governing law, venue
- [ ] Approve Sched. F accommodation and Stripe sequencing
- [ ] Approve Driver Portal / hour reconciliation exhibit
- [ ] Sign-off before enabling OS signing or portal flags

---

*Generated for founder resume after unexpected shutdown. OS remains in internal-review mode.*