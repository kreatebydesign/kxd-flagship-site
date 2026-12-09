/**
 * Local QA: fictional strategic agreement signing flow (not Primal v4).
 *   KXD_SERVER_ONLY_SHIM=1 npx tsx --import ./scripts/shims/register-server-only.mjs scripts/verify-strategic-agreement-signing-flow.ts
 */

import { getPayload } from "payload";
import config from "@payload-config";
import { createHash } from "node:crypto";
import { buildStrategicSigningFixturePackage } from "../lib/strategic-master-agreement/signing/fixture-package";
import {
  countersignStrategicAgreementAsKxd,
  freezeStrategicAgreementVersion,
  issueStrategicSigningLink,
  readSavedStrategicExecutedPdf,
  signStrategicAgreementAsClient,
} from "../lib/strategic-master-agreement/signing/workflow";
import { evaluateStrategicSigningGate } from "../lib/strategic-master-agreement/signing/gate";
import { parseStrategicMasterAgreementPackage } from "../lib/strategic-master-agreement/parse-package";
import { resolveStrategicAgreementDocumentHashForContract } from "../lib/strategic-master-agreement/document-hash";
import { normalizeLifecyclePackage } from "../lib/proposal-lifecycle/package";

type Check = { name: string; ok: boolean; detail?: string };

const checks: Check[] = [];

function record(name: string, ok: boolean, detail?: string) {
  checks.push({ name, ok, detail });
  const mark = ok ? "✓" : "✗";
  console.log(`${mark} ${name}${detail ? ` — ${detail}` : ""}`);
}

async function findQaContractId(): Promise<number> {
  const payload = await getPayload({ config });
  const fixtureKey = buildStrategicSigningFixturePackage().seedKey;
  const clients = await payload.find({
    collection: "clients" as never,
    where: { slug: { equals: "qa-strategic-signing-client" } },
    limit: 1,
    overrideAccess: true,
  });
  const clientId = (clients.docs[0] as { id?: number } | undefined)?.id;
  if (!clientId) throw new Error("Run seed-strategic-agreement-signing-fixture.ts first.");

  const contracts = await payload.find({
    collection: "contracts" as never,
    where: { client: { equals: clientId } },
    limit: 20,
    overrideAccess: true,
  });
  const match = (contracts.docs as Array<{ id: number; legalProvisions?: unknown }>).find(
    (d) => parseStrategicMasterAgreementPackage(d.legalProvisions)?.seedKey === fixtureKey,
  );
  if (!match) throw new Error("QA contract not found.");
  return match.id;
}

async function findPrimalContract(): Promise<{ id: number; pkg: ReturnType<typeof parseStrategicMasterAgreementPackage> } | null> {
  const payload = await getPayload({ config });
  const found = await payload.find({
    collection: "contracts" as never,
    where: { agreementSource: { equals: "strategic-master-agreement" } },
    limit: 50,
    overrideAccess: true,
  });
  for (const doc of found.docs as Array<{ id: number; legalProvisions?: unknown; status?: string; lifecyclePackage?: unknown }>) {
    const pkg = parseStrategicMasterAgreementPackage(doc.legalProvisions);
    const { isPrimalStrategicSigningBlocked } = await import(
      "../lib/strategic-master-agreement/primal-guard"
    );
    if (isPrimalStrategicSigningBlocked(pkg?.seedKey, pkg ?? undefined)) {
      return { id: doc.id, pkg };
    }
  }
  return null;
}

async function main() {
  const { seedStrategicAgreementSigningFixture } = await import(
    "./seed-strategic-agreement-signing-fixture.ts"
  );
  await seedStrategicAgreementSigningFixture();

  const contractId = await findQaContractId();
  record("QA fixture contract located", true, `id=${contractId}`);

  const frozen = await freezeStrategicAgreementVersion({
    contractId,
    actorEmail: "verify@local",
  });
  record("Freeze version", Boolean(frozen.documentHash));

  const link = await issueStrategicSigningLink({
    contractId,
    recipientName: "Jordan Test Signer",
    recipientEmail: "jordan.signer@qa.invalid",
    actorEmail: "verify@local",
    baseUrl: "http://localhost:3000",
  });
  record("Issue signing link", Boolean(link.signingUrl));

  const token = link.rawToken;
  const signed = await signStrategicAgreementAsClient(token, {
    name: "Jordan Test Signer",
    title: "Managing Member",
    organization: "Northline Performance Group, LLC with a deliberately long legal entity name for wrap",
    email: "jordan.signer@qa.invalid",
    typedAcknowledgment: "Jordan Test Signer",
    authorityConfirmed: true,
    reviewedConfirmed: true,
    electronicRecordsConsent: true,
    ipAddress: "127.0.0.1",
    userAgent: "verify-script",
  });
  record("Client sign", signed.alreadySigned === false && signed.awaitingKxdCountersign);

  const dup = await signStrategicAgreementAsClient(token, {
    name: "Jordan Test Signer",
    title: "Managing Member",
    organization: "Northline Performance Group, LLC",
    email: "jordan.signer@qa.invalid",
    typedAcknowledgment: "Jordan Test Signer",
    authorityConfirmed: true,
    reviewedConfirmed: true,
    electronicRecordsConsent: true,
  });
  record("Duplicate client sign is idempotent", dup.alreadySigned === true);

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
  record("KXD countersign", executed.alreadyExecuted === false && Boolean(executed.contentHash));

  const pdfA = readSavedStrategicExecutedPdf(contractId, executed.contentHash!);
  const pdfB = readSavedStrategicExecutedPdf(contractId, executed.contentHash!);
  const hashA = pdfA ? createHash("sha256").update(pdfA).digest("hex") : null;
  const hashB = pdfB ? createHash("sha256").update(pdfB).digest("hex") : null;
  record(
    "Executed PDF bytes stable",
    Boolean(hashA && hashB && hashA === hashB),
    hashA?.slice(0, 16),
  );

  const primal = await findPrimalContract();
  if (primal?.pkg) {
    const payload = await getPayload({ config });
    const doc = (await payload.findByID({
      collection: "contracts" as never,
      id: primal.id,
      depth: 0,
      overrideAccess: true,
    })) as { status?: string; legalProvisions?: unknown; lifecyclePackage?: unknown };
    const lifecycle = normalizeLifecyclePackage(doc.lifecyclePackage);
    const docHash =
      resolveStrategicAgreementDocumentHashForContract({
        legalProvisions: doc.legalProvisions,
      }) ?? "";
    const gate = evaluateStrategicSigningGate({
      pkg: primal.pkg,
      lifecycle,
      contractStatus: String(doc.status),
      currentDocumentHash: docHash,
    });
    record("Primal v4 signing gate closed", gate.allowed === false, gate.reasons[0]);
  } else {
    record("Primal v4 signing gate closed", false, "Primal contract not found locally");
  }

  const failed = checks.filter((c) => !c.ok);
  if (failed.length) {
    console.error(`\n${failed.length} check(s) failed.`);
    process.exit(1);
  }
  console.log(`\n${checks.length}/${checks.length} signing flow checks passed.`);
  if (executed.absolutePath) {
    console.log(`Executed PDF: ${executed.absolutePath}`);
  }
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});