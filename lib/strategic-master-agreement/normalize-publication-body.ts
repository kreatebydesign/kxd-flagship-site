import { PRIMAL_TECHNOLOGY_INVENTORY_PDF_MARKER } from "./primal-v5/primal-v52-content";

/** Remove PDF layout markers from display text (canonical hash text still stores the marker). */
export function normalizeStrategicPublicationBodyForDisplay(body: string): string {
  return body.split(PRIMAL_TECHNOLOGY_INVENTORY_PDF_MARKER).join("\n");
}

export function strategicPublicationBodyNeedsTechnologyTable(body: string): boolean {
  if (body.includes(PRIMAL_TECHNOLOGY_INVENTORY_PDF_MARKER)) return true;
  return /Technology capability summary/i.test(body);
}

const UNRESOLVED_PLACEHOLDER = /\[\[[A-Z0-9_]+\]\]/g;

export function findUnresolvedStrategicPublicationPlaceholders(body: string): string[] {
  const normalized = normalizeStrategicPublicationBodyForDisplay(body);
  const matches = normalized.match(UNRESOLVED_PLACEHOLDER);
  return matches ? [...new Set(matches)] : [];
}