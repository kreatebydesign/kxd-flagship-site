import {
  STAFF_INDICATOR_LABEL,
  type StaffOpportunityIndicators,
} from "@/lib/staff/sales/indicators";
import { OpsCard, OpsSectionHead } from "@/components/admin/operations/shared/OpsBriefing";

function IndicatorRow({
  label,
  level,
  reason,
}: {
  label: string;
  level: string;
  reason: string;
}) {
  return (
    <div className="kxd-os-staff-indicator-row" style={{ marginBottom: "0.75rem" }}>
      <p className="kxd-os-meta" style={{ marginBottom: "0.15rem" }}>
        <strong>{label}</strong> · {level}
      </p>
      <p className="kxd-os-body" style={{ fontSize: "0.92rem", margin: 0 }}>
        {reason}
      </p>
    </div>
  );
}

export function StaffOpportunityIndicatorsCard({
  indicators,
}: {
  indicators: StaffOpportunityIndicators;
}) {
  return (
    <OpsCard className="kxd-os-ops-card-padding">
      <OpsSectionHead label="Opportunity indicators" />
      <p className="kxd-os-meta" style={{ marginBottom: "0.75rem" }}>
        Nonfinancial signals only. These are not closing probabilities or project values.
      </p>
      <IndicatorRow
        label="Fit"
        level={STAFF_INDICATOR_LABEL[indicators.fit]}
        reason={indicators.fitReason}
      />
      <IndicatorRow
        label="Buying intent"
        level={STAFF_INDICATOR_LABEL[indicators.buyingIntent]}
        reason={indicators.buyingIntentReason}
      />
      <IndicatorRow
        label="Evidence confidence"
        level={STAFF_INDICATOR_LABEL[indicators.evidenceConfidence]}
        reason={indicators.evidenceConfidenceReason}
      />
      <IndicatorRow
        label="Priority"
        level={STAFF_INDICATOR_LABEL[indicators.priority]}
        reason={indicators.priorityReason}
      />
    </OpsCard>
  );
}