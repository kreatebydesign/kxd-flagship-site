import type { ReactNode } from "react";
import { AgreementInlineText } from "@/components/agreement/AgreementInlineText";
import { parseAgreementBodyBlocks } from "@/lib/agreement-presentation/parse-body-blocks";
import { buildClientFacingTechnologyInventoryTableRows } from "@/lib/strategic-master-agreement/primal-v5/technology-inventory";
import { normalizeStrategicPublicationBodyForDisplay } from "@/lib/strategic-master-agreement/normalize-publication-body";
import { StrategicTechnologyCapabilityTable } from "./StrategicTechnologyCapabilityTable";

/** HTML/CSS publication body — mirrors PDF marker handling for technology inventory. */
export function StrategicAgreementPublicationBody(props: {
  text: string;
  variant?: "signing" | "workspace";
}) {
  const normalized = normalizeStrategicPublicationBodyForDisplay(props.text);
  const blocks = parseAgreementBodyBlocks(normalized);
  const inventoryRows = buildClientFacingTechnologyInventoryTableRows();
  const nodes: ReactNode[] = [];
  const skipped = new Set<number>();
  let key = 0;
  const bodyClass =
    props.variant === "signing"
      ? "kxd-agreement-doc__body-flow kxd-agreement-doc__body-flow--signing"
      : "kxd-agreement-doc__body-flow";

  for (let index = 0; index < blocks.length; index++) {
    if (skipped.has(index)) continue;
    const block = blocks[index]!;

    if (block.type === "section") {
      const title = block.title;
      const isArticle = block.article || /^ARTICLE\s+\d+/i.test(title);
      const isSchedule = /^SCHEDULE\s+[A-G]/i.test(title);
      const lead = blocks[index + 1]?.type === "paragraph" ? blocks[index + 1] : null;
      if (lead && (isArticle || isSchedule)) skipped.add(index + 1);

      if (isArticle) {
        const [label, ...rest] = title.split(/\s+—\s+/);
        const name = rest.join(" — ");
        nodes.push(
          <div key={`art-${key++}`} className="kxd-agreement-doc__article-block">
            <p className="kxd-agreement-doc__article-num">{label}</p>
            {name ? <h3 className="kxd-agreement-doc__article-title">{name}</h3> : null}
            {lead && lead.type === "paragraph" ? (
              <p className="kxd-agreement-doc__paragraph">
                <AgreementInlineText text={lead.text} />
              </p>
            ) : null}
          </div>,
        );
        continue;
      }
      if (isSchedule) {
        const [label, ...rest] = title.split(/\s+—\s+/);
        const name = rest.join(" — ");
        nodes.push(
          <div key={`sch-${key++}`} className="kxd-agreement-doc__schedule-block">
            <p className="kxd-agreement-doc__schedule-id">{label}</p>
            {name ? <h3 className="kxd-agreement-doc__schedule-title">{name}</h3> : null}
            {lead && lead.type === "paragraph" ? (
              <p className="kxd-agreement-doc__paragraph">
                <AgreementInlineText text={lead.text} />
              </p>
            ) : null}
          </div>,
        );
        continue;
      }
      nodes.push(
        <h3 key={`s-${key++}`} className="kxd-agreement-doc__section">
          {title}
        </h3>,
      );
      continue;
    }

    if (block.type === "subheading") {
      nodes.push(
        <h4 key={`sh-${key++}`} className="kxd-agreement-doc__subheading">
          <AgreementInlineText text={block.text} />
        </h4>,
      );
      continue;
    }

    if (block.type === "paragraph") {
      if (/^Technology capability summary:?$/i.test(block.text.trim())) {
        nodes.push(
          <div key={`tech-${key++}`} className="kxd-agreement-doc__tech-block">
            <h4 className="kxd-agreement-doc__subheading">Technology capability summary</h4>
            <StrategicTechnologyCapabilityTable rows={inventoryRows} />
          </div>,
        );
        continue;
      }
      const trimmed = block.text.trim();
      if (!trimmed) continue;
      nodes.push(
        <p key={`p-${key++}`} className="kxd-agreement-doc__paragraph">
          <AgreementInlineText text={block.text} />
        </p>,
      );
      continue;
    }

    if (block.type === "bullets") {
      nodes.push(
        <ul key={`ul-${key++}`} className="kxd-agreement-doc__list">
          {block.items.map((item, i) => (
            <li key={`li-${key}-${i}`}>
              <AgreementInlineText text={item} />
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    if (block.type === "gap") {
      nodes.push(<div key={`g-${key++}`} className="kxd-agreement-doc__gap" aria-hidden />);
    }
  }

  return <div className={bodyClass}>{nodes}</div>;
}