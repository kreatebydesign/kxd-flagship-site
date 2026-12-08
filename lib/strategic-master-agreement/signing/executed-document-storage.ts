import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { getDefaultCommercialDocumentStorageAdapter } from "@/lib/proposal-lifecycle/documents/storage/resolve";

export type StrategicExecutedDocumentRef = {
  storageKey: string;
  provider: "local" | "vercel-blob";
  contentSha256: string;
  byteLength: number;
};

function strategicExecutedBlobKey(contractId: number, contentSha256: string): string {
  return `strategic-executed/contract-${contractId}/${contentSha256.slice(0, 32)}.pdf`;
}

function localFallbackPath(contractId: number, contentSha256: string): string {
  const dir = join(process.cwd(), "storage/executed-agreements/strategic");
  mkdirSync(dir, { recursive: true });
  return join(dir, `contract-${contractId}-${contentSha256.slice(0, 16)}.pdf`);
}

/** Persists executed strategic agreement PDF (Blob in production, local in dev). */
export async function persistStrategicExecutedAgreementPdf(input: {
  contractId: number;
  pdf: Buffer;
}): Promise<{ ref: StrategicExecutedDocumentRef; absolutePath: string | null }> {
  const contentSha256 = createHash("sha256").update(input.pdf).digest("hex");
  const key = strategicExecutedBlobKey(input.contractId, contentSha256);

  const adapter = getDefaultCommercialDocumentStorageAdapter();
  await adapter.upload({
    key,
    buffer: input.pdf,
    mimeType: "application/pdf",
  });

  let absolutePath: string | null = null;
  if (adapter.provider === "local") {
    absolutePath = localFallbackPath(input.contractId, contentSha256);
    writeFileSync(absolutePath, input.pdf);
  } else {
    absolutePath = localFallbackPath(input.contractId, contentSha256);
    writeFileSync(absolutePath, input.pdf);
  }

  return {
    ref: {
      storageKey: key,
      provider: adapter.provider,
      contentSha256,
      byteLength: input.pdf.length,
    },
    absolutePath,
  };
}

export async function readStrategicExecutedAgreementPdf(ref: StrategicExecutedDocumentRef): Promise<Buffer> {
  const adapter = getDefaultCommercialDocumentStorageAdapter();
  try {
    const opened = await adapter.open(ref.storageKey);
    return opened.body;
  } catch {
    const legacy = join(
      process.cwd(),
      "storage/executed-agreements/strategic",
      `contract-${ref.storageKey.match(/contract-(\d+)/)?.[1] ?? "0"}-${ref.contentSha256.slice(0, 16)}.pdf`,
    );
    if (existsSync(legacy)) {
      return readFileSync(legacy);
    }
    throw new Error("Executed agreement PDF not found.");
  }
}