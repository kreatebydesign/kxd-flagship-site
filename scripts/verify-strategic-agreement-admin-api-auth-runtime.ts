/**
 * Runtime HTTP auth for strategic agreement admin APIs (isolated dev server).
 * Requires QA_BASE_URL (default http://localhost:3001) and seeded users + Primal strategic contract.
 */
import assert from "node:assert/strict";
import { request as playwrightRequest } from "playwright";
import { getPayload } from "payload";
import config from "@payload-config";
import { loadIsolatedDevCreds } from "./lib/playwright-isolated-login.ts";
import { parseStrategicMasterAgreementPackage } from "../lib/strategic-master-agreement/parse-package";

const BASE = (process.env.QA_BASE_URL?.trim() || "http://localhost:3001").replace(/\/$/, "");

type RouteProbe = {
  name: string;
  method: "POST" | "GET";
  path: (contractId: number) => string;
  body?: object;
};

const ROUTES: RouteProbe[] = [
  {
    name: "approve-commercial",
    method: "POST",
    path: (id) => `/api/admin/operations/strategic-agreement/${id}/approve-commercial`,
  },
  {
    name: "enable-execution",
    method: "POST",
    path: (id) => `/api/admin/operations/strategic-agreement/${id}/enable-execution`,
  },
  {
    name: "confirm-execution-prerequisites",
    method: "POST",
    path: (id) => `/api/admin/operations/strategic-agreement/${id}/confirm-execution-prerequisites`,
  },
  {
    name: "signing-link",
    method: "POST",
    path: (id) => `/api/admin/operations/strategic-agreement/${id}/signing-link`,
    body: { recipientName: "Auth Probe", recipientEmail: "auth.probe@kxd-sales-intelligence-verify.local" },
  },
  { name: "freeze", method: "POST", path: (id) => `/api/admin/operations/strategic-agreement/${id}/freeze` },
  {
    name: "countersign",
    method: "POST",
    path: (id) => `/api/admin/operations/strategic-agreement/${id}/countersign`,
  },
  { name: "pdf", method: "GET", path: (id) => `/api/admin/operations/strategic-agreement/${id}/pdf` },
  {
    name: "executed-pdf",
    method: "GET",
    path: (id) => `/api/admin/operations/strategic-agreement/${id}/executed-pdf`,
  },
];

async function findStrategicContractId(): Promise<number> {
  const payload = await getPayload({ config });
  const found = await payload.find({
    collection: "contracts",
    where: { agreementSource: { equals: "strategic-master-agreement" } },
    limit: 20,
    depth: 0,
    overrideAccess: true,
  });
  for (const doc of found.docs as Array<{ id: number; legalProvisions?: unknown }>) {
    if (parseStrategicMasterAgreementPackage(doc.legalProvisions)) return doc.id;
  }
  throw new Error(
    "No strategic master agreement contract in DB. Run seed:primal-strategic-agreement on cert sqlite first.",
  );
}

async function loginAdmin(
  ctx: Awaited<ReturnType<typeof playwrightRequest.newContext>>,
  email: string,
  password: string,
): Promise<void> {
  const res = await ctx.post(`${BASE}/api/users/login`, {
    data: { email, password },
    timeout: 120_000,
  });
  assert.equal(res.status(), 200, `login failed for ${email.split("@")[0]}@…`);
}

async function callRoute(
  ctx: Awaited<ReturnType<typeof playwrightRequest.newContext>>,
  probe: RouteProbe,
  contractId: number,
): Promise<{ status: number; body: string }> {
  const url = `${BASE}${probe.path(contractId)}`;
  if (probe.method === "GET") {
    const res = await ctx.get(url, { timeout: 120_000 });
    return { status: res.status(), body: await res.text() };
  }
  const res = await ctx.post(url, { data: probe.body ?? {}, timeout: 120_000 });
  return { status: res.status(), body: await res.text() };
}

async function main(): Promise<void> {
  const contractId = await findStrategicContractId();
  const creds = loadIsolatedDevCreds();
  let passed = 0;

  const anon = await playwrightRequest.newContext();
  for (const probe of ROUTES) {
    const { status } = await callRoute(anon, probe, contractId);
    assert.equal(status, 401, `${probe.name}: unauthenticated expected 401, got ${status}`);
    passed += 1;
  }
  await anon.dispose();
  console.log(`  ✓ ${ROUTES.length} routes reject unauthenticated requests (401)`);

  const unauthorized = await playwrightRequest.newContext();
  const mutating = ROUTES.filter((r) => r.method === "POST");
  const unauthorizedCreds = creds.credentials.unauthorized;
  assert.ok(unauthorizedCreds, "Missing unauthorized dev user in credentials file");
  await loginAdmin(unauthorized, unauthorizedCreds.email, unauthorizedCreds.password);
  for (const probe of mutating) {
    const { status } = await callRoute(unauthorized, probe, contractId);
    assert.ok(
      status === 401 || status === 403,
      `${probe.name}: non-operator staff mutations expected 401/403, got ${status}`,
    );
    passed += 1;
  }
  await unauthorized.dispose();
  console.log("  ✓ Non-operator staff denied strategic mutations (401/403)");

  const bds = await playwrightRequest.newContext();
  await loginAdmin(bds, creds.credentials.bds.email, creds.credentials.bds.password);
  for (const probe of ROUTES) {
    const { status, body } = await callRoute(bds, probe, contractId);
    assert.ok(
      status === 403 || status === 404,
      `${probe.name}: cross-client / scoped staff expected 403/404, got ${status}`,
    );
    if (status === 403 && probe.method === "POST") {
      assert.match(body, /Staff permission denied|not in assigned scope|Unauthorized|Permission/i);
    }
    passed += 1;
  }
  await bds.dispose();
  console.log("  ✓ Restricted BDS denied Primal strategic contract (403/404 cross-client scope)");

  const founder = await playwrightRequest.newContext();
  await loginAdmin(founder, creds.credentials.founder.email, creds.credentials.founder.password);
  for (const probe of ROUTES) {
    const { status, body } = await callRoute(founder, probe, contractId);
    assert.notEqual(status, 401, `${probe.name}: founder must not see 401 (got ${status})`);
    if (status === 403) {
      assert.ok(
        !body.includes("Staff permission denied") && !body.includes("not in assigned scope"),
        `${probe.name}: founder 403 must be business rule, not client-scope denial`,
      );
    }
    passed += 1;
  }
  await founder.dispose();
  console.log("  ✓ Founder session passes admin gate on all routes (no 401/403 scope denial)");

  console.log(`\nStrategic agreement runtime API auth: ${passed} checks passed (contractId=${contractId}).`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});