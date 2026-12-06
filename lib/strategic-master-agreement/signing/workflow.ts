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
import { renderStrategicMasterAgreementPdf } from "../export-pdf";
import { renderStrategicExecutedAgreementPdf } from "../export-pdf-executed";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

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
      signingOrder: "client-first",
      intendedSignerEmail: null,
      intendedSignerName: null,
      executedContentHash: lifecycle.strategicExecution?.executedContentHash ?? null,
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
        signingOrder: "client-first",
      }),
      intendedSignerEmail: input.recipientEmail.trim().toLowerCase(),
      intendedSignerName: input.recipientName.trim(),
    },
  };
  next = appendAudit(next, {
    actor: input.actorEmail,
    action: "strategic-agreement.signing-link-issued",
    toStatus: "sent-for-signature",
  });

  const payload = await payloadClient();
  await payload.update({
    collection: CONTRACTS as never,
    id: input.contractId,
    data: {
      status: "sent-for-signature",
      signerName: input.recipientName,
      signerEmail: input.recipientEmail,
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
    ipAddress?: string | null;
    userAgent?: string | null;
  },
): Promise<{ alreadySigned: boolean; awaitingKxdCountersign: boolean }> {
  const contract = await findContractBySigningToken(rawToken);
  if (!contract) throw new Error("Agreement not available.");
  const { lifecycle, documentHash } = await loadStrategicContract(Number(contract.id));

  if (lifecycle.clientSignature) {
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

  let next: ContractLifecyclePackage = {
    ...lifecycle,
    clientSignature: clientSig,
    clientViewedAt: lifecycle.clientViewedAt ?? new Date().toISOString(),
    signingTokenRevokedAt: new Date().toISOString(),
  };
  next = appendAudit(next, {
    actor: input.email,
    action: "strategic-agreement.client-signed",
    toStatus: "partially-signed",
  });

  const payload = await payloadClient();
  await payload.update({
    collection: CONTRACTS as never,
    id: contract.id,
    data: {
      status: "partially-signed",
      lifecyclePackage: next,
    } as never,
    overrideAccess: true,
  });

  return { alreadySigned: false, awaitingKxdCountersign: true };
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
  const storageDir = join(process.cwd(), "storage/executed-agreements/strategic");
  mkdirSync(storageDir, { recursive: true });
  const fileName = `contract-${input.contractId}-${contentHash.slice(0, 16)}.pdf`;
  const absolutePath = join(storageDir, fileName);
  writeFileSync(absolutePath, pdf);

  let next: ContractLifecyclePackage = {
    ...lifecycle,
    operatorSignature: operatorSig,
    executedCertificate: certificate,
    strategicExecution: {
      ...frozen,
      executedContentHash: contentHash,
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
  try {
    assertSigningTokenActive(lifecycle, rawToken);
  } catch {
    if (!lifecycle.clientSignature) return { unavailable: true as const };
  }
  if (lifecycle.clientSignature && lifecycle.operatorSignature) {
    return { unavailable: true as const, completed: true as const };
  }
  return {
    unavailable: false as const,
    contractId: Number(contract.id),
    title: pkg.title,
    clientDisplayName: pkg.clientDisplayName,
    agreementVersion: pkg.agreementVersion,
    reviewStatusLabel: pkg.reviewStatusLabel,
    body: clientFacingBody,
    alreadySigned: Boolean(lifecycle.clientSignature),
  };
}

export async function renderStrategicDraftPdf(contractId: number): Promise<Buffer> {
  const { pkg, clientFacingBody } = await loadStrategicContract(contractId);
  return renderStrategicMasterAgreementPdf({
    title: pkg.title,
    version: pkg.agreementVersion,
    reviewStatusLabel: pkg.reviewStatusLabel,
    clientDisplayName: pkg.clientDisplayName,
    body: clientFacingBody,
    variant: "black-gold",
  });
}