/** Distinguish founder internal ledger IDs from external bank confirmations. */

const INTERNAL_LEDGER_PREFIX = "KXD-FOUNDER-HIST-";

export function isInternalLedgerReference(reference: string): boolean {
  return reference.trim().startsWith(INTERNAL_LEDGER_PREFIX);
}

export function formatExternalReferenceDisplay(reference: string): string {
  const trimmed = reference.trim();
  if (!trimmed) return "No reference";
  if (isInternalLedgerReference(trimmed)) {
    return `Internal ledger ID (${trimmed})`;
  }
  return `Bank confirmation ${trimmed}`;
}

export function maskExternalReference(reference: string): string {
  const trimmed = reference.trim();
  if (isInternalLedgerReference(trimmed)) {
    return trimmed;
  }
  if (trimmed.length <= 4) return "••••";
  return `••••${trimmed.slice(-4)}`;
}