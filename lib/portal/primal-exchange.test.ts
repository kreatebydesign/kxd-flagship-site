/**
 * Run: PRIMAL_KXD_PORTAL_EXCHANGE_SECRET=test npx tsx --test lib/portal/primal-exchange.test.ts
 */
import assert from "node:assert/strict";
import { createHmac, randomBytes } from "crypto";
import { describe, it } from "node:test";
import {
  isSafePortalReturnPath,
  parsePrimalPortalExchangeToken,
  PRIMAL_PORTAL_EXCHANGE_AUDIENCE,
  PRIMAL_PORTAL_EXCHANGE_ISSUER,
} from "./primal-exchange";
import { consumePrimalExchangeNonce } from "./primal-exchange-replay";

function buildTestToken(email: string, secret: string): string {
  const claims = {
    iss: PRIMAL_PORTAL_EXCHANGE_ISSUER,
    aud: PRIMAL_PORTAL_EXCHANGE_AUDIENCE,
    email: email.trim().toLowerCase(),
    staffId: "staff_qa_bridge",
    exp: Math.floor(Date.now() / 1000) + 60,
    nonce: randomBytes(8).toString("hex"),
  };
  const payload = Buffer.from(JSON.stringify(claims), "utf8").toString("base64url");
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

  it("rejects replayed nonces", () => {
    const exp = Math.floor(Date.now() / 1000) + 120;
    const nonce = randomBytes(6).toString("hex");
    assert.equal(consumePrimalExchangeNonce(nonce, exp), true);
    assert.equal(consumePrimalExchangeNonce(nonce, exp), false);
  });
});