import React from "react";
import { Document, Page, Text, View, Image, StyleSheet } from "@react-pdf/renderer";
import { AgreementPdfPageFooter } from "@/lib/agreement-presentation/pdf-document";
import { parseAgreementInlineEmphasis } from "@/lib/agreement-presentation/inline-emphasis";
import { resolveKxdReportLogoAsset } from "@/lib/kxd-report-engine/logos";
import {
  ensureProposalPdfFonts,
  PROPOSAL_PDF_SANS,
  PROPOSAL_PDF_SERIF,
} from "@/lib/proposal-builder/pdf-fonts";
import type { TypedSignatureEvidence } from "@/lib/proposal-lifecycle/types";
import type { StrategicMasterAgreementCommercial } from "./types";
import { StrategicAgreementPdfBody } from "./strategic-agreement-pdf-body";
import {
  buildClientFacingTechnologyInventoryTableRows,
  type ClientTechnologyInventoryRow,
} from "./primal-v5/technology-inventory";
import {
  KREATE_AGREEMENT_LEGAL_ENTITY,
  KREATE_AGREEMENT_LEGAL_NAME,
  PRIMAL_AGREEMENT_COLLECTIVE_NAME,
} from "./primal-v5/client-party-naming";
import { resolvePrimalAgreementLogoAsset } from "./primal-brand-assets";

ensureProposalPdfFonts();

const GOLD = "#C2AA72";
const INK = "#0c0b0a";
const IVORY = "#f4efe6";
const PAPER = "#f7f3eb";
const BODY_INK = "#1f1c19";
const MUTED = "rgba(31,28,25,0.55)";

const styles = StyleSheet.create({
  coverPage: {
    backgroundColor: INK,
    paddingVertical: 64,
    paddingHorizontal: 56,
    fontFamily: PROPOSAL_PDF_SANS,
    color: IVORY,
    flex: 1,
    justifyContent: "flex-end",
  },
  coverLogoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 28,
    marginBottom: 40,
  },
  coverLogoKxd: { width: 64, height: 60, objectFit: "contain" },
  coverLogoPrimal: { width: 120, height: 36, objectFit: "contain" },
  coverLogoDivider: {
    width: 1,
    height: 44,
    backgroundColor: GOLD,
    opacity: 0.55,
  },
  coverEyebrow: {
    fontSize: 7.5,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    color: GOLD,
    marginBottom: 14,
  },
  coverTitle: {
    fontFamily: PROPOSAL_PDF_SERIF,
    fontSize: 26,
    lineHeight: 1.22,
    marginBottom: 18,
    color: IVORY,
    maxWidth: 420,
  },
  coverParties: {
    fontFamily: PROPOSAL_PDF_SERIF,
    fontSize: 12,
    lineHeight: 1.55,
    color: "rgba(244,239,230,0.88)",
    marginBottom: 4,
  },
  coverRule: { height: 1, backgroundColor: GOLD, width: 72, marginVertical: 22 },
  coverMeta: { fontSize: 8.5, color: "rgba(244,239,230,0.5)", letterSpacing: 0.3 },
  pageChrome: {
    position: "absolute",
    top: 28,
    left: 56,
    right: 56,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pageChromeLeft: {
    fontSize: 7,
    letterSpacing: 0.9,
    textTransform: "uppercase",
    color: MUTED,
  },
  pageChromeRight: { fontSize: 7, color: MUTED },
  bodyPage: {
    paddingTop: 56,
    paddingBottom: 72,
    paddingHorizontal: 56,
    fontFamily: PROPOSAL_PDF_SANS,
    backgroundColor: PAPER,
    color: BODY_INK,
  },
  investmentPage: {
    paddingTop: 56,
    paddingBottom: 72,
    paddingHorizontal: 56,
    backgroundColor: PAPER,
    flex: 1,
  },
  investmentHeader: { marginBottom: 28 },
  investmentTitle: {
    fontFamily: PROPOSAL_PDF_SERIF,
    fontSize: 22,
    color: BODY_INK,
    marginBottom: 6,
  },
  investmentLead: {
    fontFamily: PROPOSAL_PDF_SERIF,
    fontSize: 10,
    lineHeight: 1.55,
    color: MUTED,
    maxWidth: 400,
  },
  investmentGrid: { marginTop: 8 },
  investmentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: "#e5ddd0",
  },
  investmentLabel: {
    fontSize: 8,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: MUTED,
    width: "42%",
    paddingRight: 12,
  },
  investmentValue: {
    fontFamily: PROPOSAL_PDF_SERIF,
    fontSize: 10,
    lineHeight: 1.45,
    color: BODY_INK,
    width: "58%",
    textAlign: "right",
  },
  execPage: {
    paddingTop: 56,
    paddingBottom: 72,
    paddingHorizontal: 56,
    backgroundColor: PAPER,
    fontFamily: PROPOSAL_PDF_SANS,
  },
  execTitle: {
    fontFamily: PROPOSAL_PDF_SERIF,
    fontSize: 20,
    color: BODY_INK,
    marginBottom: 8,
  },
  execIntro: {
    fontFamily: PROPOSAL_PDF_SERIF,
    fontSize: 9.75,
    lineHeight: 1.5,
    color: MUTED,
    marginBottom: 20,
    maxWidth: 440,
  },
  execBlock: { marginBottom: 14 },
  execOrg: {
    fontFamily: PROPOSAL_PDF_SERIF,
    fontSize: 13,
    color: BODY_INK,
    marginBottom: 2,
  },
  execName: { fontSize: 10, color: BODY_INK, marginBottom: 2 },
  execNameTitle: { fontSize: 9, color: MUTED, marginBottom: 12 },
  execFieldLabel: {
    fontSize: 7.5,
    letterSpacing: 0.45,
    textTransform: "uppercase",
    color: MUTED,
    marginBottom: 6,
  },
  execSignLine: {
    borderBottomWidth: 1,
    borderBottomColor: GOLD,
    height: 30,
    marginBottom: 12,
  },
  execDateRow: { flexDirection: "row", gap: 12 },
  execDateLine: {
    borderBottomWidth: 1,
    borderBottomColor: GOLD,
    height: 20,
    flex: 1,
    marginBottom: 4,
  },
});

function PublicationPageChrome(props: { version: string }) {
  return (
    <View style={styles.pageChrome} fixed>
      <Text style={styles.pageChromeLeft}>Strategic partnership agreement</Text>
      <Text style={styles.pageChromeRight}>Version {props.version}</Text>
    </View>
  );
}

function InvestmentOverview(props: {
  commercial: StrategicMasterAgreementCommercial;
  version: string;
}) {
  const c = props.commercial;
  const rows: Array<{ label: string; value: string }> = [
    {
      label: "Annual commitment (combined)",
      value: `USD $${c.annualStrategicServicesUsd.toLocaleString("en-US")} — joint and several (both client entities)`,
    },
    {
      label: "Term",
      value: `${c.termStartDate} through ${c.termEndDate}`,
    },
    ...c.installments.map((row) => ({
      label: row.label,
      value: `USD $${row.amountUsd.toLocaleString("en-US")}${row.dueDate ? ` · due ${row.dueDate}` : ""}`,
    })),
    {
      label: "Development allocation (months 1–6)",
      value: `Up to ${c.initialDevelopmentAllocationHours} dedicated hours (Schedule B)`,
    },
    {
      label: "Development allocation (months 7–12)",
      value: c.secondDevelopmentEntitlementNote.replace(/^Months seven through twelve:\s*/i, ""),
    },
    {
      label: "Google Ads management",
      value: "Included during the initial term; client-funded ad spend (Schedule F)",
    },
    {
      label: "Managed hosting",
      value: "Previously purchased annual coverage honored per Schedule A and F",
    },
  ];
  if (c.combinedAccommodationUsd) {
    const voided = c.invoiceAccommodations.every((row) => row.status === "void-completed");
    rows.push({
      label: "Prior services accommodation",
      value: voided
        ? `USD $${c.combinedAccommodationUsd.toLocaleString("en-US")} absorbed at no additional charge; separate charges canceled (Schedule F)`
        : `USD $${c.combinedAccommodationUsd.toLocaleString("en-US")} (Schedule F)`,
    });
  }
  return (
    <Page size="LETTER" style={styles.investmentPage}>
      <PublicationPageChrome version={props.version} />
      <View style={styles.investmentHeader}>
        <Text style={styles.investmentTitle}>Investment overview</Text>
        <Text style={styles.investmentLead}>
          Summary of the annual strategic partnership commitment between Kreate by Design and the
          Primal client parties. Detailed terms appear in the articles and schedules that follow.
        </Text>
      </View>
      <View style={styles.investmentGrid}>
        {rows.map((row) => (
          <View key={row.label} style={styles.investmentRow}>
            <Text style={styles.investmentLabel}>{row.label}</Text>
            <Text style={styles.investmentValue}>{row.value}</Text>
          </View>
        ))}
      </View>
      <AgreementPdfPageFooter label="Kreate by Design · Primal Motorsports" />
    </Page>
  );
}

function ExecutionSignatureBlock(props: {
  org: string;
  name: string;
  title: string;
}) {
  return (
    <View style={styles.execBlock}>
      <Text style={styles.execOrg}>{props.org}</Text>
      <Text style={styles.execName}>{props.name}</Text>
      <Text style={styles.execNameTitle}>{props.title}</Text>
      <Text style={styles.execFieldLabel}>Signature</Text>
      <View style={styles.execSignLine} />
      <Text style={styles.execFieldLabel}>Date</Text>
      <View style={styles.execDateLine} />
    </View>
  );
}

function AcceptanceExecutionPage(props: { footerLabel: string; version: string }) {
  return (
    <Page size="LETTER" style={styles.execPage} wrap={false}>
      <PublicationPageChrome version={props.version} />
      <Text style={styles.execTitle}>Acceptance & Execution</Text>
      <Text style={styles.execIntro}>
        Each entity below executes only for itself. By signing, the parties acknowledge and agree
        to the terms and schedules of this Agreement.
      </Text>

      <ExecutionSignatureBlock
        org={KREATE_AGREEMENT_LEGAL_NAME}
        name="Matthew Lunger"
        title="Founder & CEO · Authorized commercial representative"
      />
      <ExecutionSignatureBlock
        org="Primal Racing Group LLC"
        name="JB Layman"
        title="Chief Executive Officer / Authorized Signatory"
      />
      <ExecutionSignatureBlock
        org="Primal Motorsports Inc."
        name="JB Layman"
        title="Authorized Signatory"
      />

      <AgreementPdfPageFooter label={props.footerLabel} />
    </Page>
  );
}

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
  inventoryRows?: ClientTechnologyInventoryRow[];
}) {
  const kxdLogo = resolveKxdReportLogoAsset();
  const primalLogo = resolvePrimalAgreementLogoAsset();
  const clientName = props.clientDisplayName || PRIMAL_AGREEMENT_COLLECTIVE_NAME;
  const inventoryRows = props.inventoryRows ?? buildClientFacingTechnologyInventoryTableRows();
  const showStaticExecution = !props.kxdSignature && !props.clientSignature;

  return (
    <Document>
      <Page size="LETTER" style={styles.coverPage}>
        <View style={styles.coverLogoRow}>
          {kxdLogo.exists ? (
            <Image src={kxdLogo.absolutePath} style={styles.coverLogoKxd} />
          ) : null}
          {kxdLogo.exists && primalLogo.exists ? <View style={styles.coverLogoDivider} /> : null}
          {primalLogo.exists ? (
            <Image src={primalLogo.absolutePath} style={styles.coverLogoPrimal} />
          ) : null}
        </View>
        <Text style={styles.coverEyebrow}>Strategic partnership</Text>
        <Text style={styles.coverTitle}>{props.title}</Text>
        <View style={styles.coverRule} />
        <Text style={styles.coverParties}>{KREATE_AGREEMENT_LEGAL_ENTITY}</Text>
        <Text style={styles.coverParties}>{clientName}</Text>
        <Text style={styles.coverMeta}>Version {props.version}</Text>
      </Page>

      {props.commercial ? (
        <InvestmentOverview commercial={props.commercial} version={props.version} />
      ) : null}

      <Page size="LETTER" style={styles.bodyPage} wrap>
        <PublicationPageChrome version={props.version} />
        <StrategicAgreementPdfBody body={props.body} inventoryRows={inventoryRows} />
        <AgreementPdfPageFooter label={props.footerLabel} />
      </Page>

      {showStaticExecution ? (
        <AcceptanceExecutionPage footerLabel={props.footerLabel} version={props.version} />
      ) : null}
    </Document>
  );
}