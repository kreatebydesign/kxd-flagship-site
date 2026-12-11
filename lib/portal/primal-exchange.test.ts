/**
 * Run: PRIMAL_KXD_PORTAL_EXCHANGE_SECRET=test npx tsx --test lib/portal/primal-exchange.test.ts
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isSafePortalReturnPath,
  parsePrimalPortalExchangeToken,
} from "./primal-exchange.ts";
import { createHmac, randomBytes } from "crypto";

function buildTestToken(email: string, secret: string): string {
  const normalized = email.trim().toLowerCase();
  const expiresAt = Math.floor(Date.now() / 1000) + 60;
  const nonce = randomBytes(8).toString("hex");
  const emailB64 = Buffer.from(normalized, "utf8").toString("base64url");
  const payload = `${emailB64}.${expiresAt}.${nonce}`;
  const sig = createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

describe("primal portal exchange", () => {
  it("rejects unsafe return paths", () => {
    assert.equal(isSafePortalReturnPath("/portal/calendar"), true);
    assert.equal(isSafePortalReturnPath("https://evil.test/portal"), false);
    assert.equal(isSafePortalReturnPath("/portal//calendar"), false);
  });

  it("parses a valid signed token", () => {
    process.env.PRIMAL_KXD_PORTAL_EXCHANGE_SECRET = "unit-test-secret";
    const token = buildTestToken("jb@example.com", "unit-test-secret");
    const parsed = parsePrimalPortalExchangeToken(token);
    assert.ok(parsed);
    assert.equal(parsed?.email, "jb@example.com");
  });
});