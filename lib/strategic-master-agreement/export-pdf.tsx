import React from "react";
import { Document, pdf } from "@react-pdf/renderer";
import {
  AgreementPdfBodyFromText,
  AgreementPdfBrandHeader,
  AgreementPdfLetterPage,
} from "@/lib/agreement-presentation/pdf-document";
import { StrategicBlackGoldPdfDocument } from "./export-pdf-black-gold";
import { buildClientFacingTechnologyInventoryTableRows } from "./primal-v5/technology-inventory";
import type { StrategicMasterAgreementCommercial } from "./types";

export async function renderStrategicMasterAgreementPdf(input: {
  title: string;
  version: string;
  reviewStatusLabel: string;
  clientDisplayName?: string;
  body: string;
  variant?: "classic" | "black-gold";
  commercial?: StrategicMasterAgreementCommercial;
  legalProvisions?: unknown;
}): Promise<Buffer> {
  const footer = `${input.title} · Version ${input.version}`;
  const variant = input.variant ?? "black-gold";
  const doc =
    variant === "black-gold" ? (
      <StrategicBlackGoldPdfDocument
        title={input.title}
        version={input.version}
        reviewStatusLabel={input.reviewStatusLabel}
        clientDisplayName={input.clientDisplayName ?? "Client"}
        body={input.body}
        footerLabel={footer}
        commercial={input.commercial}
        inventoryRows={buildClientFacingTechnologyInventoryTableRows()}
      />
    ) : (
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