import React from "react";
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import { parseAgreementInlineEmphasis } from "@/lib/agreement-presentation/inline-emphasis";
import { parseAgreementBodyBlocks } from "@/lib/agreement-presentation/parse-body-blocks";
import {
  PROPOSAL_PDF_SANS,
  PROPOSAL_PDF_SERIF,
} from "@/lib/proposal-builder/pdf-fonts";
import type { ClientTechnologyInventoryRow } from "./primal-v5/technology-inventory";
import { PRIMAL_TECHNOLOGY_INVENTORY_PDF_MARKER } from "./primal-v5/primal-v52-content";

const GOLD = "#C2AA72";
const INK = "#1f1c19";
const MUTED = "rgba(31,28,25,0.58)";

const styles = StyleSheet.create({
  articleNum: {
    fontFamily: PROPOSAL_PDF_SANS,
    fontSize: 7.5,
    letterSpacing: 1.1,
    textTransform: "uppercase",
    color: GOLD,
    marginBottom: 2,
  },
  articleTitle: {
    fontFamily: PROPOSAL_PDF_SERIF,
    fontSize: 12.5,
    color: INK,
    marginBottom: 8,
  },
  scheduleTitle: {
    fontFamily: PROPOSAL_PDF_SERIF,
    fontSize: 13,
    color: INK,
    marginBottom: 8,
  },
  scheduleId: {
    fontFamily: PROPOSAL_PDF_SANS,
    fontSize: 7.5,
    letterSpacing: 1.1,
    textTransform: "uppercase",
    color: GOLD,
    marginBottom: 2,
  },
  p: {
    fontFamily: PROPOSAL_PDF_SERIF,
    fontSize: 9.75,
    lineHeight: 1.58,
    marginBottom: 8,
    color: INK,
  },
  subheading: {
    fontFamily: PROPOSAL_PDF_SANS,
    fontSize: 9,
    fontWeight: 600,
    marginTop: 6,
    marginBottom: 5,
    color: INK,
  },
  invIntro: {
    fontFamily: PROPOSAL_PDF_SERIF,
    fontSize: 9.5,
    lineHeight: 1.55,
    marginBottom: 10,
    color: MUTED,
  },
  invTable: { marginTop: 4, marginBottom: 12 },
  invHeadRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: GOLD,
    paddingBottom: 5,
    marginBottom: 4,
  },
  invHeadCell: {
    fontFamily: PROPOSAL_PDF_SANS,
    fontSize: 7,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: MUTED,
  },
  invRow: {
    flexDirection: "row",
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: "#e8e0d4",
    minHeight: 22,
  },
  invCap: {
    fontFamily: PROPOSAL_PDF_SERIF,
    fontSize: 9,
    lineHeight: 1.45,
    color: INK,
    width: "38%",
    paddingRight: 8,
  },
  invCat: {
    fontFamily: PROPOSAL_PDF_SANS,
    fontSize: 8,
    lineHeight: 1.4,
    color: MUTED,
    width: "18%",
    paddingRight: 6,
  },
  invStatus: {
    fontFamily: PROPOSAL_PDF_SANS,
    fontSize: 8,
    lineHeight: 1.4,
    color: INK,
    width: "18%",
    paddingRight: 6,
  },
  invConfig: {
    fontFamily: PROPOSAL_PDF_SANS,
    fontSize: 8,
    lineHeight: 1.4,
    color: MUTED,
    width: "26%",
  },
  sectionGap: { height: 4 },
});

function StrategicInventoryTable({ rows }: { rows: ClientTechnologyInventoryRow[] }) {
  const [firstRow, ...restRows] = rows;
  return (
    <View style={styles.invTable}>
      <Text style={styles.invIntro}>
        The following table summarizes major technology capabilities within scope of this
        Agreement. Status reflects good-faith engineering assessment and is not a warranty of
        production readiness for every module.
      </Text>
      <View wrap={false} minPresenceAhead={36}>
        <View style={styles.invHeadRow}>
          <Text style={[styles.invHeadCell, { width: "38%" }]}>Capability</Text>
          <Text style={[styles.invHeadCell, { width: "18%" }]}>Category</Text>
          <Text style={[styles.invHeadCell, { width: "18%" }]}>Status</Text>
          <Text style={[styles.invHeadCell, { width: "26%" }]}>Configuration</Text>
        </View>
        {firstRow ? (
          <View style={styles.invRow}>
            <Text style={styles.invCap}>{firstRow.capability}</Text>
            <Text style={styles.invCat}>{firstRow.category}</Text>
            <Text style={styles.invStatus}>{firstRow.status}</Text>
            <Text style={styles.invConfig}>{firstRow.configuration}</Text>
          </View>
        ) : null}
      </View>
      {restRows.map((row) => (
        <View key={row.capability} style={styles.invRow}>
          <Text style={styles.invCap}>{row.capability}</Text>
          <Text style={styles.invCat}>{row.category}</Text>
          <Text style={styles.invStatus}>{row.status}</Text>
          <Text style={styles.invConfig}>{row.configuration}</Text>
        </View>
      ))}
    </View>
  );
}

function InlineParagraph({ text }: { text: string }) {
  const spans = parseAgreementInlineEmphasis(text);
  return (
    <Text style={styles.p}>
      {spans.map((span, index) =>
        span.kind === "strong" ? (
          <Text key={index} style={{ fontWeight: 600 }}>
            {span.text}
          </Text>
        ) : (
          <Text key={index}>{span.text}</Text>
        ),
      )}
    </Text>
  );
}

/** Publication agreement body with measured technology inventory table (no bullet overlap). */
export function StrategicAgreementPdfBody(props: {
  body: string;
  inventoryRows: ClientTechnologyInventoryRow[];
}) {
  const normalized = props.body
    .split(PRIMAL_TECHNOLOGY_INVENTORY_PDF_MARKER)
    .join("\n");
  const blocks = parseAgreementBodyBlocks(normalized);
  const skipped = new Set<number>();

  return (
    <>
      {blocks.map((block, index) => {
        if (skipped.has(index)) return null;
        const key = `sb-${index}`;
        if (block.type === "section") {
          const title = block.title;
          const isArticle = block.article || /^ARTICLE\s+\d+/i.test(title);
          const isSchedule = /^SCHEDULE\s+[A-G]/i.test(title);
          const lead =
            blocks[index + 1]?.type === "paragraph" ? blocks[index + 1] : null;
          if (lead && (isArticle || isSchedule)) skipped.add(index + 1);
          if (isArticle) {
            const [label, ...rest] = title.split(/\s+—\s+/);
            const name = rest.join(" — ");
            return (
              <View key={key}>
                <View wrap={false} minPresenceAhead={28}>
                  <View style={styles.sectionGap} />
                  <Text style={styles.articleNum}>{label}</Text>
                  {name ? <Text style={styles.articleTitle}>{name}</Text> : null}
                </View>
                {lead && lead.type === "paragraph" ? (
                  <InlineParagraph text={lead.text} />
                ) : null}
              </View>
            );
          }
          if (isSchedule) {
            const [label, ...rest] = title.split(/\s+—\s+/);
            const name = rest.join(" — ");
            return (
              <View key={key}>
                <View wrap={false} minPresenceAhead={28}>
                  <View style={styles.sectionGap} />
                  <Text style={styles.scheduleId}>{label}</Text>
                  {name ? <Text style={styles.scheduleTitle}>{name}</Text> : null}
                </View>
                {lead && lead.type === "paragraph" ? (
                  <InlineParagraph text={lead.text} />
                ) : null}
              </View>
            );
          }
          return (
            <View key={key}>
              <Text style={styles.scheduleTitle}>{title}</Text>
            </View>
          );
        }
        if (block.type === "subheading") {
          return (
            <Text key={key} style={styles.subheading}>
              {block.text}
            </Text>
          );
        }
        if (block.type === "paragraph") {
          if (/^Technology capability summary:?$/i.test(block.text.trim())) {
            return (
              <View key={key}>
                <Text style={styles.subheading}>Technology capability summary</Text>
                <StrategicInventoryTable rows={props.inventoryRows} />
              </View>
            );
          }
          return <InlineParagraph key={key} text={block.text} />;
        }
        if (block.type === "bullets") {
          return (
            <View key={key} style={{ marginBottom: 6 }}>
              {block.items.map((item, i) => (
                <View key={`${key}-${i}`} style={{ flexDirection: "row", marginBottom: 5 }}>
                  <Text style={{ width: 10, fontSize: 9.5 }}>•</Text>
                  <Text style={[styles.p, { flex: 1, marginBottom: 0 }]}>{item}</Text>
                </View>
              ))}
            </View>
          );
        }
        if (block.type === "gap") return <View key={key} style={{ height: 4 }} />;
        return null;
      })}
    </>
  );
}