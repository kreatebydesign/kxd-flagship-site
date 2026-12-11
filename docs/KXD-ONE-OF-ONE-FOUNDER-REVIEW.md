# KXD One of one — consolidated founder review

**Branch:** `feat/sales-intelligence-s1`  
**Checkpoint:** `f88d9d76` — `feat(kxd-os): verify isolated Flagship default and sales workspace shell`  
**Parent:** `1c012c94`  
**Your visual sign-off:** requested — engineering gates below are met for isolated review  

## Start here

**Workspace Review (one URL, no cookie):**  
http://localhost:3001/admin/operations/staff/oversight/workspace-review  

**Dev server (leave running):**

```bash
npm run dev:isolated-sales
```

**Seed (if login fails):**

```bash
DATABASE_URI= DATABASE_URL= PAYLOAD_SQLITE_PATH=file:./storage/qa/sales-intelligence-s1.sqlite npm run seed:sales-intelligence-dev
DATABASE_URI= DATABASE_URL= PAYLOAD_SQLITE_PATH=file:./storage/qa/sales-intelligence-s1.sqlite npm run seed:sales-intelligence-visual-review
npm run print:sales-intelligence-local-login
```

---

## Batch A — verified

| Requirement | Result |
|-------------|--------|
| Isolated seed + credentials | **Done** (`/tmp/kxd-sales-intelligence-dev-credentials.json`) |
| API login (no fragile form click) | **Done** (`scripts/lib/playwright-isolated-login.ts`) |
| Flagship default without preview cookie | **PASS** `npm run verify:flagship-runtime-default` |
| Direct routes + refresh + CDS staff | **PASS** (same script) |
| Fresh browser (no `kxd_flagship_preview=1`) | **PASS** |

Root causes from prior checkpoint remain documented in git history (`85a0d916`): opt-in Flagship, Signature sales branch, competing CSS.

---

## Batches B–G — engineering status

| Batch | Scope | Status |
|-------|--------|--------|
| **B** | Tokens, product language, sales subnav/shell CSS | **Done** (incremental; no parallel theme) |
| **C** | Sales Overview subnav; Discover + Prospects shells; copy | **Done** (Overview still uses pipeline data; not a full redesign) |
| **D** | Cathy/Tyler Flagship default + review launcher copy | **Done** (staff shells from prior work; preview API unchanged) |
| **E** | Team compensation presentation | **Done** (`/admin/operations/staff/oversight/sales-compensation`) |
| **F** | Browser QA without cookie | **PASS** `npm run verify:flagship-responsive-qa` → `docs/qa/flagship/responsive/` |
| **G** | Functional + privacy regression | **PASS** `npm run verify:commercial-workflow-e2e` |

### Route matrix (sales-critical)

| Surface | Engineering | Founder visual |
|---------|-------------|----------------|
| Workspace Review | Verified runtime | **Needs review** |
| Today | Verified runtime | **Needs review** |
| Sales overview | Verified runtime | **Needs review** |
| Discover | Verified runtime | **Needs review** |
| Prospects | Verified runtime | **Needs review** |
| Staff workspace (CDS/BDS) | Verified runtime | **Needs review** |
| Team compensation | Shell + copy | **Needs review** |
| Meeting prep | Functional (prior cert) | **Needs review** |
| Postgres production | Blocked (founder) | N/A |

Full admin inventory: `npm run generate:admin-route-inventory` → `docs/generated/admin-route-inventory.json`.

---

## Direct links

| | URL |
|--|-----|
| Workspace Review | http://localhost:3001/admin/operations/staff/oversight/workspace-review |
| Today | http://localhost:3001/admin/operations/today |
| Sales | http://localhost:3001/admin/sales |
| Discover | http://localhost:3001/admin/sales/discover |
| Prospects | http://localhost:3001/admin/sales/leads |
| Team compensation | http://localhost:3001/admin/operations/staff/oversight/sales-compensation |
| Staff workspace | http://localhost:3001/admin/operations/staff/sales |
| Components | http://localhost:3001/admin/operations/design-system/flagship-review |

Dev logins: `sales-dev+founder@`, `sales-dev+cds@`, `sales-dev+bds@` (`…-verify.local`).

---

## Standards (permanent)

- `design-system/os/KXD-PRODUCT-STANDARD.md`
- `docs/KXD-OS-PRODUCT-LANGUAGE.md`
- `docs/KXD-PRODUCT-ACCEPTANCE-RUBRIC.md`

---

## Preserved safeguards

- No production deploy, push, merge, or production DB changes.
- Financial privacy + staff permission scripts in e2e chain.
- Tyler production identity preserved; Cathy draft only; no compensation activation.
- Simulated meeting booking default; no live calendar.

---

## Remaining before production release

1. Your visual approval on matrix above.
2. Neon staging branch + migration (`migrations/20261203_sales_intelligence_s2_s3_radar.ts`).
3. Deeper Sales overview composition (density, charts) if you want beyond pipeline+subnav.
4. Platform-wide Flagship adoption (non-sales modules) per `docs/FLAGSHIP-PLATFORM-ADOPTION-MATRIX.md`.
5. Live Google Calendar + Cathy payroll only with explicit follow-up authorization.

---

## Regression commands (verified this pass)

```bash
npm run verify:flagship-runtime-default
npm run verify:flagship-responsive-qa
npm run verify:commercial-workflow-e2e
npx tsc --noEmit
```

**Performance / accessibility:** no new baselines measured this pass; rubric in `docs/KXD-PRODUCT-ACCEPTANCE-RUBRIC.md` applies to your review.