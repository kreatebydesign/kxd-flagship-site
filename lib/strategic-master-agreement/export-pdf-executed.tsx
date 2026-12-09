import { pdf } from "@react-pdf/renderer";
import type { TypedSignatureEvidence } from "@/lib/proposal-lifecycle/types";
import { StrategicBlackGoldPdfDocument } from "./export-pdf-black-gold";

export async function renderStrategicExecutedAgreementPdf(input: {
  title: string;
  version: string;
  clientDisplayName: string;
  body: string;
  documentHash: string;
  kxdSignature: TypedSignatureEvidence;
  clientSignature: TypedSignatureEvidence;
}): Promise<Buffer> {
  const footer = `${input.title} · v${input.version} · Executed · ${input.documentHash.slice(0, 16)}…`;
  const doc = (
    <StrategicBlackGoldPdfDocument
      title={input.title}
      version={input.version}
      reviewStatusLabel="Executed"
      clientDisplayName={input.clientDisplayName}
      body={input.body}
      footerLabel={footer}
      kxdSignature={input.kxdSignature}
      clientSignature={input.clientSignature}
    />
  );
  const instance = pdf(doc);
  const blob = await instance.toBlob();
  return Buffer.from(await blob.arrayBuffer());
}