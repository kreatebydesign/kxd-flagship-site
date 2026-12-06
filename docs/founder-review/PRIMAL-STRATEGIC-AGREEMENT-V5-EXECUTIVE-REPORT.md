# Primal Strategic Partnership Agreement V5.0 — Executive Report

**Date:** 2026-12-05  
**Status:** Reconciliation draft — **not approved for execution**  
**Branch:** `chore/payroll-release-20261201` (local)

---

## 1. Overall verdict

V5.0 is implemented as a **reconciliation draft** that preserves the V4.0 legal and commercial foundation, adds evidence-backed founder reconciliation tooling, strengthens Schedule B/D/F continuity and IP framing, elevates PDF presentation, and keeps **signing, Stripe mutations, portal release, and client email disabled**.

Commercial closure is **not** claimed. Material approval gates remain (historical hour ledger, second-period dev allocation, prior signed agreements, live Stripe verification, counsel review).

V4.0 remains **immutable** in the repository; the live local contract record was refreshed to V5.0 with `priorVersions` archiving V4.0.

---

## 2. Work completed

- `lib/strategic-master-agreement/primal-v5/` — technology inventory, historical commitments, Stripe package records, founder assessments, v5 content/draft builders.
- Seed path `upsertPrimalStrategicAgreementDraft()` now builds **V5.0** (`primal-motorsports-master-strategic-v5`).
- Founder workspace tabs via `PrimalStrategicFounderWorkspace` (commercial, technology, history, Stripe, capacity, dev hours, versions).
- PDF: commercial summary page, static signature layout, black/gold cover retained.
- Guards: `isPrimalStrategicSigningBlocked()` on freeze, signing-link, countersign, toolbar.
- Scripts: `verify-primal-strategic-agreement-v5`, `sync-primal-v5-legal-source`, `export-primal-strategic-agreement-v5-pdf`, `reconcile-primal-stripe-readonly`.
- Draft JB email (unsent): `docs/founder-review/PRIMAL-STRATEGIC-AGREEMENT-V5-DRAFT-EMAIL-JB.md`.

---

## 3. Verified historical commitments and evidence

| Topic | Evidence | Status |
|-------|----------|--------|
| $24k annual, Nov 25 2026–Nov 24 2027, two $12k installments | `docs/legal-sources/primal-strategic-agreement-v4.md`, seeded commercial | **Verified repo** |
| 120h initial dev allocation | Schedule B v4/v5 | **Verified repo** |
| Driver Portal functional list | Schedule B | **Verified repo** — map vs inventory required |
| Google Ads included; $60/day client spend | Schedule F | **Verified repo** |
| $6,250 accommodation (JMENWKFQ-0021 + PRIMAL-0022) | Schedule F, founder package | **Package record** — live Stripe not verified |
| First installment PRIMAL-0024 paid | Package + founder docs | **Package record** — requires live Stripe read |
| P1 Florida planned only | Schedule G | **Verified repo** |
| Prior signed Primal agreements | Repo search | **Missing** — founder to supply |
| Historical engineering hour ledger | Not in SQLite/repo | **Missing** — export required |

Assumptions are **not** stated as facts in the agreement text.

---

## 4. Technology inventory summary (15 modules)

Founder detail: in-app **Technology** tab and `technology-inventory.ts`. Client-facing summary embedded in Schedule B (v5).

**Production-implemented (examples):** public website stack, Client Portal/CES, lead inbox, registration/Stripe flows, inventory CMS, website workspace, analytics/reporting, Google Ads assets, advanced school lead ops, calendar, documents/deliverables, executive review pack.

**Partial / phased:** Driver Portal (screens + Schedule B commitments vs implementation).

**Proposed:** P1 Florida multi-location deployment.

**Ownership:** Predominantly **KXD reusable platform** with Primal configuration; client branding/creative and merchant-operated ad spend classified separately.

---

## 5. Commercial reconciliation

Preserved V4.0 framework unless evidence requires amendment:

- **Annual:** $24,000  
- **Term:** 2026-11-25 → 2027-11-24  
- **Installments:** $12,000 (execution) + $12,000 (2027-05-25)  
- **Reviews:** strategic review / second invoice 2027-05-10; renewal review 2027-10-25; decision target 2027-11-10  
- **Accommodation:** $6,250 conditional on execution + verified open invoices  

Revenue vs cash: **$24k contracted**; **$12k cash** recorded on first installment per package (not re-audited without Stripe API).

---

## 6. Stripe verification results

**Phase status:** Complete via **independent live Stripe read-only verification (KXD account), 2026-12-05.** No Stripe mutations.

| Reference | Amount | Verified status |
|-----------|--------|-----------------|
| PRIMAL-0024 | $12,000 | Paid, $0 remaining (`in_1UfiTjH7v7C2pv8kPp1njRAa`; payment_record `inpay_1UhcN1H7v7C2pv8k8EAfmTz8`) — **not bank-reconciled in agreement text** |
| PRIMAL-0022 | $4,500 | Open, unpaid (`in_1UbQF9H7v7C2pv8krL3s6eKz`) |
| JMENWKFQ-0021 | $1,750 | Open, unpaid (`in_1UbH4eH7v7C2pv8k1etGdFvA`) |
| Second installment draft | $12,000 | Draft, not issued (`in_1UitzyH7v7C2pv8kx5wFVxTo`); period May 25 – Nov 24, 2027 |

**Prior paid (preserve rights):** JMENWKFQ-0020 ($1,195 hosting through Nov 3, 2027); JMENWKFQ-0017 ($5,500 calendar/reg); JMENWKFQ-0013 / 0018 (ads geo incl. Florida).

**Credit notes:** None on listed accommodation/installment invoices.

**On execution only:** authorize void/credit for $6,250 accommodation per accounting policy.

---

## 7. Recommended development allocation (120 hours)

**Drafting framework (founder direction):** **Option A** — honor **120 hours** months 1–6; **preserve Driver Portal**; **no automatic second 120** months 7–12.

**Recommended second period:** **up to 80 dedicated development hours** for net-new scope (founder final approval required). Portal baseline as existing commitment; continuity under Schedule A.

**Alternatives:** B (stricter maintenance split); C (bracket until ledger — blocks signing).

---

## 8. Founder-only profitability assessment

See in-app **Capacity** panel. Headline: **sustainability pending** hour reconciliation and second-period decision. Internal KXD product investment must not be billed as client hours without written classification. No invented labor dollars or historical hours.

---

## 9. Intellectual property and licensing

Schedule C/D v4 language preserved; v5 adds **software continuity** and accommodation verification clauses. KXD retains reusable technology; Primal retains brand, data, and paid client-exclusive creative. Future subscriptions, licenses, source access, exclusivity, and acquisitions require **separate signed instruments**. No future pricing fixed in v5.

---

## 10. Florida expansion

Schedule G unchanged in substance: Atlanta authorized; P1 West Palm area **planned**; implementation, advertising, software, training, and recurring fees require **location addenda** unless verified prior commitment. KXD commercialization rights preserved.

---

## 11. Material changes from V4.0

- Version **5.0** reconciliation draft label and `priorVersions` archive for 4.0  
- Schedule B: reconciliation framework + client technology inventory summary  
- Schedule D: explicit post-term hosting/license and continuity bullets  
- Schedule F: accommodation conditional on live invoice verification  
- Pre-execution block references v5 reconciliation checklist  
- Expanded legal-review blockers (Stripe, prior agreements, accommodation accounting)  
- Founder reconciliation UI, governance tracked items from codebase audit  
- PDF: commercial summary page + draft signature page  

---

## 12. Unresolved founder decisions (approval gates)

Consolidated sheet: **`docs/founder-review/PRIMAL-V5-FOUNDER-DECISION-SHEET.md`**

Stripe read-only verification is **closed**. Remaining gates: second-period hours (recommend **80h** under Option A), hour ledger, hosting/retainer overlap, prior agreements if any, legal brackets, accommodation accounting on execution, inventory acceptance attachment, signing release when ready.

---

## 13. Items requiring legal counsel

- Governing law, venue, entity names, authorized signatories  
- Liability cap carve-outs (privacy, IP, gross negligence)  
- Indemnity scope vs motorsports operations and merchant-of-record  
- Collection interest and enforceability  
- DPA timing and subprocessors  
- Nonrecourse and change-of-control  
- Accommodation/waiver tax and accounting characterization  

Agreement is **not** attorney-approved.

---

## 14. Test and build results

| Check | Result |
|-------|--------|
| `verify:primal-strategic-agreement` (v4 frozen) | **11/11 passed** |
| `verify:primal-strategic-agreement-v5` | **8/8 passed** |
| `seed:primal-strategic-agreement` | **OK** — contract 1 → v5.0, hash `1284e85b…` |
| `export:primal-strategic-agreement-v5-pdf` | **OK** — 109,504 bytes |
| `reconcile:primal-stripe-readonly` | **Blocker** — no API key |
| `npx tsc -p tsconfig.json --noEmit` | **Passed** (exit 0) |
| `npm run build` (2026-12-05, logged) | **Passed** (exit 0) — see `storage/logs/primal-v5-production-build-2026-12-05.log` (~17 min; TS + static generation) |

Client-facing isolation: founder profitability, Stripe actions, and allocation options are excluded from `resolveStrategicMasterAgreementClientFacingBody` (verified in v5 script).

---

## 15. Local founder agreement URL

http://localhost:3000/admin/operations/client-command/1/commercial/strategic-agreement/1

---

## 16. Local PDF export path

`storage/qa-screenshots/primal-strategic-agreement/primal-strategic-agreement-v5-reconciliation-draft.pdf`

(V4 PDF remains at `storage/qa-screenshots/primal-strategic-agreement/primal-strategic-agreement-v4-internal-review.pdf`.)

---

## 17. Visual QA evidence

- PDF generated locally with cover, commercial summary, agreement body, and draft signature page.  
- Page-by-page automated raster QA not run in this phase (no `pdfinfo` on host).  
- Founder workspace: manual browser QA recommended at review URL after `npm run dev`.  
- Playwright founder login capture remains blocked on Payload admin form shape (prior session note).

---

## 18. Changed files (representative)

- `lib/strategic-master-agreement/primal-v5/**` (new)  
- `lib/strategic-master-agreement/primal-guard.ts` (new)  
- `lib/strategic-master-agreement/seed-service.ts`  
- `docs/legal-sources/primal-strategic-agreement-v5.md` (new)  
- `components/strategic-agreement/PrimalStrategicFounderWorkspace.tsx` (new)  
- `components/strategic-agreement/StrategicMasterAgreementReview.tsx`  
- `lib/strategic-master-agreement/export-pdf-black-gold.tsx`  
- API signing routes + `package.json` scripts  
- `docs/founder-review/PRIMAL-STRATEGIC-AGREEMENT-V5-EXECUTIVE-REPORT.md` (this file)

---

## 19. Recommended next action

1. Founder review session using in-app **Reconciliation** tabs and v5 PDF.  
2. Provide prior agreements + hour ledger; select dev allocation option.  
3. Run `STRIPE_SECRET_KEY=… npm run reconcile:primal-stripe-readonly` (read-only).  
4. Engage counsel on bracketed legal items.  
5. After gates clear: update v5 brackets, re-sync legal source, refresh hash, then decide on signing enablement (explicit authorization only).

---

*KXD OS — Primal Strategic Agreement V5.0 reconciliation phase. No production deploy, no client send, no Stripe writes.*