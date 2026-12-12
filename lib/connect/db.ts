/**
 * Phase 6 Batch C3 — shared Postgres executor detection for Connect.
 *
 * Prefer database-native operations when the Payload Postgres adapter is active.
 * SQLite local fallbacks must not define production Postgres behavior.
 */

import "server-only";

import { resolveConnectLocalDbTarget } from "@/lib/connect/local-fixture-guard";

/** Matches payload.config.ts: Postgres only when DATABASE_URI/URL is set. */
export function isPayloadPostgresConfigured(): boolean {
  return Boolean(
    process.env.DATABASE_URI?.trim() || process.env.DATABASE_URL?.trim(),
  );
}

export type ConnectPgExecutable = {
  execute: (query: unknown) => Promise<unknown>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  transaction?: (fn: (tx: ConnectPgExecutable) => Promise<any>) => Promise<any>;
};

export function getConnectPostgresExecutor(payload: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  db?: any;
}): ConnectPgExecutable | null {
  if (resolveConnectLocalDbTarget().kind === "sqlite") {
    return null;
  }
  const db = payload.db;
  if (!db) return null;
  if (db.drizzle && typeof db.drizzle.execute === "function") {
    return db.drizzle as ConnectPgExecutable;
  }
  if (typeof db.execute === "function") {
    return db as ConnectPgExecutable;
  }
  return null;
}

export function canUseConnectPostgres(payload: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  db?: any;
}): boolean {
  if (!isPayloadPostgresConfigured()) {
    return false;
  }
  return getConnectPostgresExecutor(payload) != null;
}

export function asRowList<T>(
  rows: { rows?: T[] } | T[] | null | undefined,
): T[] {
  if (!rows) return [];
  if (Array.isArray(rows)) return rows;
  return rows.rows ?? [];
}
