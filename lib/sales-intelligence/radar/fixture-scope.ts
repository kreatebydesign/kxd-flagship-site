/**
 * Separates operational certification fixtures from founder visual review data.
 * Stored in evidenceSummary prefix — not production business identity.
 */

export const RADAR_FIXTURE_OPERATIONAL_CERT_PREFIX = "OPERATIONAL_CERT:";
export const RADAR_FIXTURE_VISUAL_REVIEW_PREFIX = "VISUAL_REVIEW:";

export function isOperationalCertRadarFixture(evidenceSummary: unknown): boolean {
  return (
    typeof evidenceSummary === "string" &&
    evidenceSummary.trimStart().startsWith(RADAR_FIXTURE_OPERATIONAL_CERT_PREFIX)
  );
}

export function operationalCertRadarEvidence(summary: string): string {
  const body = summary.trim();
  return `${RADAR_FIXTURE_OPERATIONAL_CERT_PREFIX} ${body}`;
}

export function visualReviewRadarEvidence(summary: string): string {
  const body = summary.trim();
  return `${RADAR_FIXTURE_VISUAL_REVIEW_PREFIX} ${body}`;
}