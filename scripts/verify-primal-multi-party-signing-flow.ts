/**
 * Primal v5 multi-entity signing certification (QA fixture only).
 *   KXD_SERVER_ONLY_SHIM=1 npx tsx --import ./scripts/shims/register-server-only.mjs scripts/verify-primal-multi-party-signing-flow.ts
 */

import { getPayload } from "payload";
import config from "@payload-config";
import { parseStrategicMasterAgreementPackage } from "../lib/strategic-master-agreement/parse-package";
import { normalizeLifecyclePackage } from "../lib/proposal-lifecycle/package";
import {
  countersignStrategicAgreementAsKxd,
  freezeStrategicAgreementVersion,
  issueStrategicSigningLink,
  signStrategicAgreementAsClient,
} from "../lib/strategic-master-agreement/signing/workflow";
import { resolveStrategicSigningStatusLabel } from "../lib/strategic-master-agreement/signing/multi-party";

const FIXTURE_SEED = "qa-primal-multi-signing-fixture-v1";

type Check = { name: string; ok: boolean; detail?: string };
const checks: Check[] = [];

function record(name: string, ok: boolean, detail?: string) {
  checks.push({ name, ok, detail });
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? ` — ${detail}` : ""}`);
}

async function findContractId(): Promise<number> {
  const payload = await getPayload({ config });
  const clients = await payload.find({
    collection: "clients" as never,
    where: { slug: { equals: "qa-primal-multi-signing-client" } },
    limit: 1,
    overrideAccess: true,
  });
  const clientId = (clients.docs[0] as { id?: number } | undefined)?.id;
  if (!clientId) throw new Error("Run seed-primal-multi-signing-fixture.ts first.");
  const contracts = await payload.find({
    collection: "contracts" as never,
    where: { client: { equals: clientId } },
    limit: 10,
    overrideAccess: true,
  });
  const doc = (contracts.docs as Array<{ id: number; legalProvisions?: unknown }>).find(
    (d) => parseStrategicMasterAgreementPackage(d.legalProvisions)?.seedKey === FIXTURE_SEED,
  );
  if (!doc) throw new Error("QA multi-entity contract missing.");
  return doc.id;
}

async function loadState(contractId: number) {
  const payload = await getPayload({ config });
  const doc = (await payload.findByID({
    collection: "contracts" as never,
    id: contractId,
    depth: 0,
    overrideAccess: true,
  })) as { status?: string; lifecyclePackage?: unknown; legalProvisions?: unknown };
  const pkg = parseStrategicMasterAgreementPackage(doc.legalProvisions)!;
  const lifecycle = normalizeLifecyclePackage(doc.lifecyclePackage);
  const label = resolveStrategicSigningStatusLabel({
    pkg,
    lifecycle,
    contractStatus: String(doc.status),
  });
  return { pkg, lifecycle, label, status: String(doc.status) };
}

async function resetFixture() {
  const { seedPrimalMultiSigningFixture } = await import("./seed-primal-multi-signing-fixture.ts");
  await seedPrimalMultiSigningFixture();
}

async function runOnce(runLabel: string) {
  console.log(`\n--- ${runLabel} ---\n`);
  await resetFixture();

  const contractId = await findContractId();
  record("QA multi-entity contract", true, `id=${contractId}`);

  const frozen = await freezeStrategicAgreementVersion({
    contractId,
    actorEmail: "verify@local",
  });
  record("Freeze + document hash", Boolean(frozen.documentHash), frozen.documentHash?.slice(0, 12));

  const link = await issueStrategicSigningLink({
    contractId,
    recipientName: "JB Layman (QA)",
    recipientEmail: "jb.layman.qa@example.com",
    actorEmail: "verify@local",
    baseUrl: "http://localhost:3000",
  });
  record("Signing link issued", Boolean(link.signingUrl));

  let state = await loadState(contractId);
  record("Awaiting client signatures", state.label === "Awaiting Client Signatures", state.label);

  const racing = await signStrategicAgreementAsClient(link.rawToken, {
    name: "JB Layman (QA)",
    title: "CEO",
    organization: "Primal Racing Group LLC",
    email: "jb.layman.qa@example.com",
    typedAcknowledgment: "JB Layman (QA)",
    authorityConfirmed: true,
    reviewedConfirmed: true,
    electronicRecordsConsent: true,
    clientPartyKey: "primal-racing-group-llc",
    ipAddress: "127.0.0.1",
    userAgent: "verify-multi",
  });
  record(
    "First entity signature",
    racing.awaitingAdditionalClientParties === true && !racing.awaitingKxdCountersign,
  );

  state = await loadState(contractId);
  record("Partially signed", state.label === "Partially Signed", state.label);

  const motorsports = await signStrategicAgreementAsClient(link.rawToken, {
    name: "JB Layman (QA)",
    title: "CEO",
    organization: "Primal Motorsports Inc.",
    email: "jb.layman.qa@example.com",
    typedAcknowledgment: "JB Layman (QA)",
    authorityConfirmed: true,
    reviewedConfirmed: true,
    electronicRecordsConsent: true,
    clientPartyKey: "primal-motorsports-inc",
  });
  record(
    "Second entity signature",
    motorsports.awaitingKxdCountersign === true,
  );

  state = await loadState(contractId);
  record("Awaiting founder countersignature", state.label === "Awaiting Founder Signature", state.label);

  let countersignBlocked = false;
  try {
    await signStrategicAgreementAsClient(link.rawToken, {
      name: "Matthew Lunger",
      title: "Founder",
      organization: "Kreate by Design, LLC",
      email: "jb.layman.qa@example.com",
      typedAcknowledgment: "Matthew Lunger",
      authorityConfirmed: true,
      reviewedConfirmed: true,
      electronicRecordsConsent: true,
      clientPartyKey: "primal-motorsports-inc",
    });
  } catch {
    countersignBlocked = true;
  }
  record("Client token cannot re-bind KXD entity", countersignBlocked || motorsports.alreadySigned);

  let earlyKxd = false;
  try {
    await countersignStrategicAgreementAsKxd({
      contractId: contractId + 99999,
      legalName: "Matthew Lunger",
      title: "Founder",
      entityName: "Kreate by Design, LLC",
      email: "matt@kreatebydesign.com",
      typedAcknowledgment: "Matthew Lunger",
      authorityConfirmed: true,
      electronicRecordsConsent: true,
    });
  } catch {
    earlyKxd = true;
  }
  record("Countersign rejects invalid contract id", earlyKxd);

  const executed = await countersignStrategicAgreementAsKxd({
    contractId,
    legalName: "Matthew Lunger",
    title: "Founder",
    entityName: "Kreate by Design, LLC",
    email: "matt@kreatebydesign.com",
    typedAcknowledgment: "Matthew Lunger",
    authorityConfirmed: true,
    electronicRecordsConsent: true,
    actorEmail: "verify@local",
  });
  record("Founder countersignature", executed.alreadyExecuted === false);

  state = await loadState(contractId);
  record("Fully executed", state.label === "Fully Executed", state.label);

  let replayBlocked = false;
  try {
    await signStrategicAgreementAsClient(link.rawToken, {
      name: "JB Layman (QA)",
      title: "CEO",
      organization: "Primal Racing Group LLC",
      email: "jb.layman.qa@example.com",
      typedAcknowledgment: "JB Layman (QA)",
      authorityConfirmed: true,
      reviewedConfirmed: true,
      electronicRecordsConsent: true,
      clientPartyKey: "primal-racing-group-llc",
    });
  } catch {
    replayBlocked = true;
  }
  record("Post-execution client token rejected", replayBlocked);

  return checks.filter((c) => !c.ok).length === 0;
}

async function main() {
  const before = checks.length;
  const run1 = await runOnce("Run 1");
  const run1Count = checks.length - before;
  const run1Failed = checks.slice(before).filter((c) => !c.ok).length;

  const mid = checks.length;
  const run2 = await runOnce("Run 2");
  const run2Count = checks.length - mid;
  const run2Failed = checks.slice(mid).filter((c) => !c.ok).length;

  console.log(`\nRun 1: ${run1Count - run1Failed}/${run1Count} checks — ${run1 ? "PASS" : "FAIL"}`);
  console.log(`Run 2: ${run2Count - run2Failed}/${run2Count} checks — ${run2 ? "PASS" : "FAIL"}`);

  const failed = checks.filter((c) => !c.ok);
  if (failed.length) {
    console.error(`\n${failed.length} check(s) failed.`);
    process.exit(1);
  }
  console.log(`\nPrimal multi-entity signing: ${checks.length} checks passed (2 consecutive runs).`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});