import React from "react";
import { Document, pdf } from "@react-pdf/renderer";
import {
  AgreementPdfBodyFromText,
  AgreementPdfBrandHeader,
  AgreementPdfLetterPage,
} from "@/lib/agreement-presentation/pdf-document";

export async function renderStrategicMasterAgreementPdf(input: {
  title: string;
  version: string;
  reviewStatusLabel: string;
  body: string;
}): Promise<Buffer> {
  const footer = `${input.title} · Version ${input.version} · ${input.reviewStatusLabel}`;
  const doc = (
    <Document>
      <AgreementPdfLetterPage footerLabel={footer} continuedLabel={input.title} showContactInFooter>
        <AgreementPdfBrandHeader eyebrow="Strategic agreement" />
        <AgreementPdfBodyFromText body={input.body} />
      </AgreementPdfLetterPage>
    </Document>
  );
  const instance = pdf(doc);
  const blob = await instance.toBlob();
  const arrayBuffer = await blob.arrayBuffer();
  return Buffer.from(arrayBuffer);
}