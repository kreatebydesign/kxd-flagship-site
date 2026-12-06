import React from "react";
import { Document, Page, Text, View, Image, StyleSheet } from "@react-pdf/renderer";
import {
  AgreementPdfBodyFromText,
  AgreementPdfPageFooter,
  AgreementPdfSignatureBlock,
} from "@/lib/agreement-presentation/pdf-document";
import { resolveKxdReportLogoAsset } from "@/lib/kxd-report-engine/logos";
import {
  ensureProposalPdfFonts,
  PROPOSAL_PDF_SANS,
  PROPOSAL_PDF_SERIF,
} from "@/lib/proposal-builder/pdf-fonts";
import type { TypedSignatureEvidence } from "@/lib/proposal-lifecycle/types";
import type { StrategicMasterAgreementCommercial } from "./types";

ensureProposalPdfFonts();

const GOLD = "#c2aa72";
const INK = "#0c0b0a";
const WARM_WHITE = "#f4efe6";
const BODY_SURFACE = "#f7f3eb";
const BODY_INK = "#1f1c19";

const styles = StyleSheet.create({
  coverPage: {
    backgroundColor: INK,
    padding: 52,
    fontFamily: PROPOSAL_PDF_SANS,
    color: WARM_WHITE,
    flex: 1,
  },
  coverLogo: { width: 56, height: 52, marginBottom: 28, objectFit: "contain" },
  coverEyebrow: {
    fontSize: 8,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: GOLD,
    marginBottom: 12,
  },
  coverTitle: {
    fontFamily: PROPOSAL_PDF_SERIF,
    fontSize: 22,
    lineHeight: 1.25,
    marginBottom: 14,
    color: WARM_WHITE,
  },
  coverParties: {
    fontSize: 11,
    lineHeight: 1.5,
    color: "rgba(244,239,230,0.82)",
    marginBottom: 8,
  },
  coverRule: { height: 1, backgroundColor: GOLD, width: 64, marginVertical: 16 },
  coverMeta: { fontSize: 9, color: "rgba(244,239,230,0.62)", lineHeight: 1.45 },
  bodyPage: {
    paddingTop: 48,
    paddingBottom: 88,
    paddingHorizontal: 52,
    fontFamily: PROPOSAL_PDF_SANS,
    fontSize: 10,
    backgroundColor: BODY_SURFACE,
    color: BODY_INK,
  },
  bodyHeaderBar: {
    backgroundColor: INK,
    marginHorizontal: -52,
    marginTop: -48,
    paddingHorizontal: 52,
    paddingVertical: 14,
    marginBottom: 20,
  },
  bodyHeaderEyebrow: {
    fontSize: 7,
    letterSpacing: 0.9,
    textTransform: "uppercase",
    color: GOLD,
  },
  bodyHeaderTitle: {
    fontFamily: PROPOSAL_PDF_SERIF,
    fontSize: 12,
    color: WARM_WHITE,
    marginTop: 4,
  },
  sigPageHeader: {
    backgroundColor: INK,
    marginHorizontal: -52,
    marginTop: -48,
    paddingHorizontal: 52,
    paddingVertical: 16,
    marginBottom: 18,
  },
  sigPageTitle: {
    fontSize: 8,
    letterSpacing: 0.85,
    textTransform: "uppercase",
    color: GOLD,
  },
  sigStack: { gap: 18 },
  summaryPage: {
    padding: 52,
    fontFamily: PROPOSAL_PDF_SANS,
    backgroundColor: BODY_SURFACE,
    color: BODY_INK,
    flex: 1,
  },
  summaryHeader: {
    backgroundColor: INK,
    marginHorizontal: -52,
    marginTop: -52,
    paddingHorizontal: 52,
    paddingVertical: 20,
    marginBottom: 24,
  },
  summaryTitle: {
    fontFamily: PROPOSAL_PDF_SERIF,
    fontSize: 16,
    color: WARM_WHITE,
  },
  summaryEyebrow: {
    fontSize: 7,
    letterSpacing: 0.9,
    textTransform: "uppercase",
    color: GOLD,
    marginBottom: 6,
  },
  summaryRow: { fontSize: 10, lineHeight: 1.55, marginBottom: 6 },
  summaryLabel: { color: "rgba(31,28,25,0.55)", fontSize: 8, textTransform: "uppercase" },
  sigStaticPage: {
    paddingTop: 48,
    paddingBottom: 88,
    paddingHorizontal: 52,
    fontFamily: PROPOSAL_PDF_SANS,
    fontSize: 10,
    backgroundColor: BODY_SURFACE,
    color: BODY_INK,
  },
  sigFieldRow: { marginBottom: 22 },
  sigFieldLabel: { fontSize: 8, color: "rgba(31,28,25,0.55)", marginBottom: 8 },
  sigFieldLine: { borderBottomWidth: 1, borderBottomColor: GOLD, height: 28, marginBottom: 6 },
  sigFieldMeta: { fontSize: 9 },
});

export function StrategicBlackGoldPdfDocument(props: {
  title: string;
  version: string;
  reviewStatusLabel: string;
  clientDisplayName: string;
  body: string;
  footerLabel: string;
  kxdSignature?: TypedSignatureEvidence;
  clientSignature?: TypedSignatureEvidence;
  commercial?: StrategicMasterAgreementCommercial;
}) {
  const logo = resolveKxdReportLogoAsset();
  return (
    <Document>
      <Page size="LETTER" style={styles.coverPage}>
        {logo.exists ? (
          <Image src={logo.absolutePath} style={styles.coverLogo} />
        ) : null}
        <Text style={styles.coverEyebrow}>Strategic partnership agreement</Text>
        <Text style={styles.coverTitle}>{props.title}</Text>
        <View style={styles.coverRule} />
        <Text style={styles.coverParties}>Kreate by Design</Text>
        <Text style={styles.coverParties}>{props.clientDisplayName}</Text>
        <Text style={styles.coverMeta}>
          Version {props.version} · {props.reviewStatusLabel}
        </Text>
      </Page>
      {props.commercial ? (
        <Page size="LETTER" style={styles.summaryPage}>
          <View style={styles.summaryHeader}>
            <Text style={styles.summaryEyebrow}>Commercial summary</Text>
            <Text style={styles.summaryTitle}>Partnership investment overview</Text>
          </View>
          <Text style={styles.summaryLabel}>Annual commitment</Text>
          <Text style={styles.summaryRow}>
            USD ${props.commercial.annualStrategicServicesUsd.toLocaleString("en-US")}
          </Text>
          <Text style={styles.summaryLabel}>Initial term</Text>
          <Text style={styles.summaryRow}>
            {props.commercial.termStartDate} through {props.commercial.termEndDate}
          </Text>
          <Text style={styles.summaryLabel}>Installments</Text>
          {props.commercial.installments.map((row) => (
            <Text key={row.label} style={styles.summaryRow}>
              {row.label}: USD ${row.amountUsd.toLocaleString("en-US")}
            </Text>
          ))}
          <Text style={styles.summaryLabel}>Development allocation (first six months)</Text>
          <Text style={styles.summaryRow}>
            Up to {props.commercial.initialDevelopmentAllocationHours} dedicated hours (Schedule B)
          </Text>
          {props.commercial.combinedAccommodationUsd ? (
            <>
              <Text style={styles.summaryLabel}>Proposed accommodation (conditional)</Text>
              <Text style={styles.summaryRow}>
                Up to USD $
                {props.commercial.combinedAccommodationUsd.toLocaleString("en-US")} upon mutual
                execution (Schedule F)
              </Text>
            </>
          ) : null}
          <AgreementPdfPageFooter label={props.footerLabel} />
        </Page>
      ) : null}
      <Page size="LETTER" style={styles.bodyPage} wrap>
        <View style={styles.bodyHeaderBar}>
          <Text style={styles.bodyHeaderEyebrow}>Agreement text</Text>
          <Text style={styles.bodyHeaderTitle}>{props.title}</Text>
        </View>
        <AgreementPdfBodyFromText body={props.body} />
        <AgreementPdfPageFooter label={props.footerLabel} />
      </Page>
      {!props.kxdSignature && !props.clientSignature ? (
        <Page size="LETTER" style={styles.sigStaticPage} wrap>
          <View style={styles.sigPageHeader}>
            <Text style={styles.sigPageTitle}>Execution (draft — not for signature)</Text>
          </View>
          <View style={styles.sigFieldRow}>
            <Text style={styles.sigFieldLabel}>Kreate by Design — authorized representative</Text>
            <View style={styles.sigFieldLine} />
            <Text style={styles.sigFieldMeta}>Matthew Lunger · Title · Date</Text>
          </View>
          <View style={styles.sigFieldRow}>
            <Text style={styles.sigFieldLabel}>{props.clientDisplayName} — authorized representative</Text>
            <View style={styles.sigFieldLine} />
            <Text style={styles.sigFieldMeta}>Name · Title · Date</Text>
          </View>
          <AgreementPdfPageFooter label={props.footerLabel} />
        </Page>
      ) : null}
      {(props.kxdSignature || props.clientSignature) && (
        <Page size="LETTER" style={styles.bodyPage} wrap>
          <View style={styles.sigPageHeader}>
            <Text style={styles.sigPageTitle}>Execution</Text>
          </View>
          <View style={styles.sigStack}>
            <AgreementPdfSignatureBlock
              title="Kreate by Design"
              signature={props.kxdSignature!}
            />
            <AgreementPdfSignatureBlock
              title={props.clientDisplayName}
              signature={props.clientSignature!}
            />
          </View>
          <AgreementPdfPageFooter label={props.footerLabel} />
        </Page>
      )}
    </Document>
  );
}