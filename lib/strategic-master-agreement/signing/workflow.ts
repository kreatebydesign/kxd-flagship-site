import { getPayload } from "payload";
import config from "@payload-config";
import { appendAudit, normalizeLifecyclePackage } from "@/lib/proposal-lifecycle/package";
import { buildTypedSignature } from "@/lib/proposal-lifecycle/signatures";
import {
  generatePublicToken,
  hashPublicToken,
  timingSafeEqualHex,
  tokenPrefix,
} from "@/lib/proposal-lifecycle/hash";
import { sealExecutedAgreement } from "@/lib/proposal-lifecycle/executed-seal";
import type { ContractLifecyclePackage, TypedSignatureEvidence } from "@/lib/proposal-lifecycle/types";
import { resolveStrategicMasterAgreementClientFacingBody } from "../resolve-client-facing";
import { parseStrategicMasterAgreementPackage, isStrategicMasterAgreementSource } from "../parse-package";
import { computeStrategicAgreementDocumentHash } from "../document-hash";
import { evaluateStrategicSigningGate } from "./gate";
import {
  allRequiredClientPartiesSigned,
  getClientPartySignatures,
  isPrimalMultiEntityStrategicPackage,
  PRIMAL_STRATEGIC_CLIENT_PARTIES,
} from "./multi-party";
import { renderStrategicMasterAgreementPdf } from "../export-pdf";
import { renderStrategicExecutedAgreementPdf } from "../export-pdf-executed";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { persistStrategicExecutedAgreementPdf } from "./executed-document-storage";
import {
  notifyFounderAwaitingStrategicCountersign,
  notifyStrategicClientSigningInvitation,
  notifyStrategicExecutionComplete,
} from "./notifications";
import { resolveAppPublicOrigin } from "@/lib/app-url";
import { resolveStrategicClientReviewStatusLabel } from "../workspace-presentation";
import { normalizeStrategicSigningRecipient } from "./recipient";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDoc = Record<string, any>;

const CONTRACTS = "contracts";

async function payloadClient() {
  return getPayload({ config });
}

export function resolveStrategicDocumentHash(contract: {
  body?: string | null;
  legalProvisions?: unknown;
}): string {
  const pkg = parseStrategicMasterAgreementPackage(contract.legalProvisions);
  const clientFacing = resolveStrategicMasterAgreementClientFacingBody(contract);
  return computeStrategicAgreementDocumentHash({
    agreementVersion: pkg?.agreementVersion ?? "0",
    clientFacingBody: clientFacing,
  });
}

async function loadStrategicContract(contractId: number): Promise<{
  contract: AnyDoc;
  pkg: NonNullable<ReturnType<typeof parseStrategicMasterAgreementPackage>>;
  lifecycle: ContractLifecyclePackage;
  clientFacingBody: string;
  documentHash: string;
}> {
  const payload = await payloadClient();
  const contract = (await payload.findByID({
    collection: CONTRACTS as never,
    id: contractId,
    depth: 0,
    overrideAccess: true,
  })) as AnyDoc;
  if (!isStrategicMasterAgreementSource(contract.agreementSource)) {
    throw new Error("Not a strategic master agreement.");
  }
  const pkg = parseStrategicMasterAgreementPackage(contract.legalProvisions);
  if (!pkg) throw new Error("Strategic package missing.");
  const lifecycle = normalizeLifecyclePackage(contract.lifecyclePackage);
  const clientFacingBody = resolveStrategicMasterAgreementClientFacingBody(contract);
  const documentHash = computeStrategicAgreementDocumentHash({
    agreementVersion: pkg.agreementVersion,
    clientFacingBody,
  });
  return { contract, pkg, lifecycle, clientFacingBody, documentHash };
}

export async function freezeStrategicAgreementVersion(input: {
  contractId: number;
  actorEmail?: string | null;
}) {
  const { contract, pkg, lifecycle, documentHash } = await loadStrategicContract(input.contractId);
  const nextLifecycle: ContractLifecyclePackage = {
    ...lifecycle,
    strategicExecution: {
      frozenDocumentHash: documentHash,
      frozenAgreementVersion: pkg.agreementVersion,
      frozenAt: new Date().toISOString(),
      signingOrder: isPrimalMultiEntityStrategicPackage(pkg)
        ? "primal-entities-then-kxd"
        : "client-first",
      intendedSignerEmail: null,
      intendedSignerName: null,
      executedContentHash: lifecycle.strategicExecution?.executedContentHash ?? null,
      clientPartySignatures: lifecycle.strategicExecution?.clientPartySignatures ?? {},
    },
  };
  let audited = appendAudit(nextLifecycle, {
    actor: input.actorEmail,
    action: "strategic-agreement.frozen",
    toStatus: "approved-for-signature",
  });
  const payload = await payloadClient();
  await payload.update({
    collection: CONTRACTS as never,
    id: input.contractId,
    data: {
      status:
        contract.status === "internal-review" || contract.status === "draft"
          ? "approved-for-signature"
          : contract.status,
      lifecyclePackage: audited,
    } as never,
    overrideAccess: true,
  });
  return { documentHash, agreementVersion: pkg.agreementVersion };
}

export async function issueStrategicSigningLink(input: {
  contractId: number;
  recipientName: string;
  recipientEmail: string;
  actorEmail?: string | null;
  baseUrl?: string;
}) {
  const { contract, pkg, lifecycle, documentHash } = await loadStrategicContract(input.contractId);
  const gate = evaluateStrategicSigningGate({
    pkg,
    lifecycle,
    contractStatus: String(contract.status),
    currentDocumentHash: documentHash,
  });
  if (!gate.allowed) {
    throw new Error(gate.reasons.join(" "));
  }

  const recipient = normalizeStrategicSigningRecipient({
    recipientName: input.recipientName,
    recipientEmail: input.recipientEmail,
  });

  const rawToken = generatePublicToken();
  const tokenHash = hashPublicToken(rawToken);
  const base = (input.baseUrl ?? process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  );
  const signingUrl = `${base}/agreement/sign/${rawToken}`;

  let next: ContractLifecyclePackage = {
    ...lifecycle,
    signingTokenHash: tokenHash,
    signingTokenPrefix: tokenPrefix(rawToken),
    signingTokenExpiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString(),
    signingTokenRevokedAt: null,
    strategicExecution: {
      ...(lifecycle.strategicExecution ?? {
        frozenDocumentHash: documentHash,
        frozenAgreementVersion: pkg.agreementVersion,
        frozenAt: new Date().toISOString(),
        signingOrder: isPrimalMultiEntityStrategicPackage(pkg)
          ? "primal-entities-then-kxd"
          : "client-first",
      }),
      intendedSignerEmail: recipient.recipientEmail,
      intendedSignerName: recipient.recipientName,
    },
  };
  next = appendAudit(next, {
    actor: input.actorEmail,
    action: "strategic-agreement.signing-link-issued",
    toStatus: "sent-for-signature",
  });

  if (process.env.STRATEGIC_SIGNING_SEND_CLIENT_INVITE === "1") {
    next = await notifyStrategicClientSigningInvitation({
      lifecycle: next,
      recipientEmail: recipient.recipientEmail,
      recipientName: recipient.recipientName,
      clientDisplayName: pkg.clientDisplayName,
      agreementVersion: pkg.agreementVersion,
      signingUrl,
      actorEmail: input.actorEmail,
    });
  }

  const payload = await payloadClient();
  await payload.update({
    collection: CONTRACTS as never,
    id: input.contractId,
    data: {
      status: "sent-for-signature",
      signerName: recipient.recipientName,
      signerEmail: recipient.recipientEmail,
      signingTokenHash: tokenHash,
      lifecyclePackage: next,
    } as never,
    overrideAccess: true,
  });

  return { signingUrl, rawToken, tokenPrefix: next.signingTokenPrefix };
}

async function findContractBySigningToken(rawToken: string): Promise<AnyDoc | null> {
  const tokenHash = hashPublicToken(rawToken);
  const payload = await payloadClient();
  const found = await payload.find({
    collection: CONTRACTS as never,
    where: { signingTokenHash: { equals: tokenHash } },
    limit: 1,
    overrideAccess: true,
  });
  return (found.docs[0] as AnyDoc | undefined) ?? null;
}

function assertSigningTokenActive(lifecycle: ContractLifecyclePackage, rawToken: string) {
  const tokenHash = hashPublicToken(rawToken);
  if (lifecycle.signingTokenRevokedAt) throw new Error("Signing link has been revoked.");
  if (lifecycle.signingTokenExpiresAt && Date.parse(lifecycle.signingTokenExpiresAt) < Date.now()) {
    throw new Error("Signing link has expired.");
  }
  if (lifecycle.signingTokenHash && !timingSafeEqualHex(lifecycle.signingTokenHash, tokenHash)) {
    throw new Error("Invalid signing link.");
  }
}

export async function signStrategicAgreementAsClient(
  rawToken: string,
  input: {
    name: string;
    title: string;
    organization: string;
    email: string;
    typedAcknowledgment: string;
    authorityConfirmed: boolean;
    reviewedConfirmed: boolean;
    electronicRecordsConsent: boolean;
    clientPartyKey?: string;
    ipAddress?: string | null;
    userAgent?: string | null;
  },
): Promise<{
  alreadySigned: boolean;
  awaitingKxdCountersign: boolean;
  awaitingAdditionalClientParties?: boolean;
}> {
  const contract = await findContractBySigningToken(rawToken);
  if (!contract) throw new Error("Agreement not available.");
  const { pkg, lifecycle, documentHash } = await loadStrategicContract(Number(contract.id));
  const multi = isPrimalMultiEntityStrategicPackage(pkg);

  if (!multi && lifecycle.clientSignature) {
    return { alreadySigned: true, awaitingKxdCountersign: !lifecycle.operatorSignature };
  }

  assertSigningTokenActive(lifecycle, rawToken);
  if (!input.reviewedConfirmed) throw new Error("Review confirmation is required.");

  const intendedEmail = lifecycle.strategicExecution?.intendedSignerEmail?.trim().toLowerCase();
  const signerEmail = input.email.trim().toLowerCase();
  if (intendedEmail && signerEmail !== intendedEmail) {
    throw new Error("This signing link is reserved for another recipient email.");
  }

  const frozen = lifecycle.strategicExecution;
  if (!frozen || frozen.frozenDocumentHash !== documentHash) {
    throw new Error("Agreement version mismatch. Ask Kreate by Design for an updated link.");
  }

  if (multi) {
    if (!input.clientPartyKey) {
      throw new Error("Select the Client Party you are signing for.");
    }
    const party = PRIMAL_STRATEGIC_CLIENT_PARTIES.find((row) => row.key === input.clientPartyKey);
    if (!party) throw new Error("Invalid Client Party.");
    const existingSigs = getClientPartySignatures(lifecycle);
    if (existingSigs[input.clientPartyKey]) {
      return {
        alreadySigned: true,
        awaitingKxdCountersign: false,
        awaitingAdditionalClientParties: !allRequiredClientPartiesSigned(lifecycle, pkg),
      };
    }
    const org = input.organization.trim().toLowerCase();
    if (!org.includes(party.legalName.toLowerCase().split(" ")[0])) {
      throw new Error(`Organization must match ${party.legalName}.`);
    }
  }

  const clientSig = buildTypedSignature({
    legalName: input.name,
    title: input.title,
    entityName: input.organization,
    email: input.email,
    typedAcknowledgment: input.typedAcknowledgment,
    authorityConfirmed: input.authorityConfirmed,
    electronicRecordsConsent: input.electronicRecordsConsent,
    actorRole: "client",
    documentHash: frozen.frozenDocumentHash,
    ipAddress: input.ipAddress,
    userAgent: input.userAgent,
  });

  const partySigs = multi
    ? { ...getClientPartySignatures(lifecycle), [input.clientPartyKey!]: clientSig }
    : undefined;

  const allClientDone = multi
    ? PRIMAL_STRATEGIC_CLIENT_PARTIES.every((row) => partySigs?.[row.key])
    : true;

  let next: ContractLifecyclePackage = {
    ...lifecycle,
    clientSignature: allClientDone ? clientSig : lifecycle.clientSignature ?? null,
    clientViewedAt: lifecycle.clientViewedAt ?? new Date().toISOString(),
    strategicExecution: {
      ...(frozen ?? lifecycle.strategicExecution)!,
      clientPartySignatures: partySigs ?? lifecycle.strategicExecution?.clientPartySignatures,
    },
    signingTokenRevokedAt: allClientDone ? new Date().toISOString() : lifecycle.signingTokenRevokedAt,
  };
  next = appendAudit(next, {
    actor: input.email,
    action: multi
      ? `strategic-agreement.client-party-signed.${input.clientPartyKey}`
      : "strategic-agreement.client-signed",
    toStatus: allClientDone ? "partially-signed" : "sent-for-signature",
  });

  if (allClientDone) {
    const origin = resolveAppPublicOrigin();
    const clientId = String((contract as { client?: number | { id?: number } }).client ?? "");
    const clientRef =
      typeof contract.client === "object" && contract.client && "id" in contract.client
        ? String((contract.client as { id: number }).id)
        : clientId;
    const founderReviewUrl = `${origin}/admin/operations/client-command/${clientRef}/commercial/strategic-agreement/${contract.id}`;
    next = await notifyFounderAwaitingStrategicCountersign({
      lifecycle: next,
      contractId: Number(contract.id),
      clientDisplayName: pkg.clientDisplayName,
      agreementVersion: pkg.agreementVersion,
      founderReviewUrl,
    });
  }

  const payload = await payloadClient();
  await payload.update({
    collection: CONTRACTS as never,
    id: contract.id,
    data: {
      status: allClientDone ? "partially-signed" : "sent-for-signature",
      lifecyclePackage: next,
    } as never,
    overrideAccess: true,
  });

  return {
    alreadySigned: false,
    awaitingKxdCountersign: allClientDone,
    awaitingAdditionalClientParties: multi && !allClientDone,
  };
}

export async function countersignStrategicAgreementAsKxd(input: {
  contractId: number;
  legalName: string;
  title: string;
  entityName: string;
  email: string;
  typedAcknowledgment: string;
  authorityConfirmed: boolean;
  electronicRecordsConsent: boolean;
  actorEmail?: string | null;
}) {
  const { contract, pkg, lifecycle, clientFacingBody } = await loadStrategicContract(input.contractId);
  if (!allRequiredClientPartiesSigned(lifecycle, pkg)) {
    throw new Error("All required Client Party signatures must be completed before KXD countersignature.");
  }
  if (!lifecycle.clientSignature) {
    throw new Error("Client signature is required before KXD countersignature.");
  }
  if (lifecycle.operatorSignature && lifecycle.executedCertificate) {
    return { alreadyExecuted: true };
  }

  const frozen = lifecycle.strategicExecution;
  if (!frozen?.frozenDocumentHash) throw new Error("Frozen version missing.");

  const operatorSig = buildTypedSignature({
    legalName: input.legalName,
    title: input.title,
    entityName: input.entityName,
    email: input.email,
    typedAcknowledgment: input.typedAcknowledgment,
    authorityConfirmed: input.authorityConfirmed,
    electronicRecordsConsent: input.electronicRecordsConsent,
    actorRole: "kxd-operator",
    documentHash: frozen.frozenDocumentHash,
  });

  const certificate = sealExecutedAgreement({
    contractId: input.contractId,
    proposalId: 0,
    proposalNumber: `STRATEGIC-${pkg.agreementVersion}`,
    proposalVersion: 1,
    contractVersion: 1,
    documentHash: frozen.frozenDocumentHash,
    operator: operatorSig,
    client: lifecycle.clientSignature,
  });

  const pdf = await renderStrategicExecutedAgreementPdf({
    title: pkg.title,
    version: pkg.agreementVersion,
    clientDisplayName: pkg.clientDisplayName,
    body: clientFacingBody,
    kxdSignature: operatorSig,
    clientSignature: lifecycle.clientSignature,
    documentHash: frozen.frozenDocumentHash,
  });

  const contentHash = createHash("sha256").update(pdf).digest("hex");
  const persisted = await persistStrategicExecutedAgreementPdf({
    contractId: input.contractId,
    pdf: Buffer.from(pdf),
  });
  const absolutePath = persisted.absolutePath ?? "";
  const fileName = persisted.ref.storageKey.split("/").pop() ?? `contract-${input.contractId}.pdf`;

  let next: ContractLifecyclePackage = {
    ...lifecycle,
    operatorSignature: operatorSig,
    executedCertificate: certificate,
    strategicExecution: {
      ...frozen,
      executedContentHash: contentHash,
      executedDocumentRef: persisted.ref,
    },
    signingTokenRevokedAt: lifecycle.signingTokenRevokedAt ?? new Date().toISOString(),
  };
  next = appendAudit(next, {
    actor: input.actorEmail,
    action: "strategic-agreement.kxd-countersigned",
    toStatus: "executed",
  });
  next = appendAudit(next, {
    actor: "system",
    action: "strategic-agreement.executed-pdf-saved",
    reason: fileName,
  });

  const emails = [
    lifecycle.strategicExecution?.intendedSignerEmail,
    input.email,
    process.env.KXD_FOUNDER_NOTIFICATION_EMAIL,
  ].filter((row): row is string => Boolean(row && String(row).trim()));

  next = await notifyStrategicExecutionComplete({
    lifecycle: next,
    clientDisplayName: pkg.clientDisplayName,
    agreementVersion: pkg.agreementVersion,
    recipientEmails: emails,
    retrievalNote:
      "Access the fully executed agreement through the authorized founder workspace or client portal. Do not distribute unsigned copies.",
  });

  const payload = await payloadClient();
  await payload.update({
    collection: CONTRACTS as never,
    id: input.contractId,
    data: {
      status: "executed",
      signedAt: certificate.sealedAt,
      lifecyclePackage: next,
    } as never,
    overrideAccess: true,
  });

  return { alreadyExecuted: false, contentHash, fileName, absolutePath };
}

export function readSavedStrategicExecutedPdf(contractId: number, contentHash: string): Buffer | null {
  const storageDir = join(process.cwd(), "storage/executed-agreements/strategic");
  const prefix = `contract-${contractId}-`;
  const suffix = ".pdf";
  if (!existsSync(storageDir)) return null;
  const match = readdirSync(storageDir).find(
    (f) => f.startsWith(prefix) && f.endsWith(suffix) && f.includes(contentHash.slice(0, 16)),
  );
  if (!match) return null;
  return readFileSync(join(storageDir, match));
}

export async function loadStrategicSigningContext(rawToken: string) {
  const contract = await findContractBySigningToken(rawToken);
  if (!contract) return null;
  const { pkg, lifecycle, clientFacingBody } = await loadStrategicContract(Number(contract.id));
  const contractStatus = String(contract.status ?? "");
  const multi = isPrimalMultiEntityStrategicPackage(pkg);
  const partySigs = getClientPartySignatures(lifecycle);
  try {
    assertSigningTokenActive(lifecycle, rawToken);
  } catch {
    if (!allRequiredClientPartiesSigned(lifecycle, pkg)) return { unavailable: true as const };
  }
  if (lifecycle.clientSignature && lifecycle.operatorSignature) {
    return { unavailable: true as const, completed: true as const };
  }
  const reviewStatusLabel = resolveStrategicClientReviewStatusLabel({
    pkg,
    contractStatus,
  });
  return {
    unavailable: false as const,
    contractId: Number(contract.id),
    title: pkg.title,
    clientDisplayName: pkg.clientDisplayName,
    agreementVersion: pkg.agreementVersion,
    reviewStatusLabel,
    body: clientFacingBody,
    alreadySigned: Boolean(lifecycle.clientSignature),
    multiEntity: multi,
    clientParties: multi
      ? PRIMAL_STRATEGIC_CLIENT_PARTIES.map((row) => ({
          key: row.key,
          legalName: row.legalName,
          signed: Boolean(partySigs[row.key]),
        }))
      : undefined,
  };
}

export async function renderStrategicDraftPdf(contractId: number): Promise<Buffer> {
  const { contract, pkg, clientFacingBody } = await loadStrategicContract(contractId);
  const reviewStatusLabel = resolveStrategicClientReviewStatusLabel({
    pkg,
    contractStatus: String(contract.status ?? "internal-review"),
  });
  return renderStrategicMasterAgreementPdf({
    title: pkg.title,
    version: pkg.agreementVersion,
    reviewStatusLabel,
    clientDisplayName: pkg.clientDisplayName,
    body: clientFacingBody,
    variant: "black-gold",
  });
}