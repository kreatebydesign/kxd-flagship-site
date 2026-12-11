import { createHmac, timingSafeEqual } from "crypto";

export function resolvePrimalPortalExchangeSecret(): string {
  const secret =
    process.env.PRIMAL_KXD_PORTAL_EXCHANGE_SECRET?.trim() ||
    process.env.KXD_PORTAL_EXCHANGE_SECRET?.trim();
  if (!secret) {
    throw new Error(
      "PRIMAL_KXD_PORTAL_EXCHANGE_SECRET is required for Primal portal exchange.",
    );
  }
  return secret;
}

/** Token: base64url(email).expiresUnix.nonce.signature (issued by Primal OS). */
export function parsePrimalPortalExchangeToken(
  token: string,
): { email: string; expiresAt: number; nonce: string } | null {
  if (!token?.trim()) return null;
  const parts = token.trim().split(".");
  if (parts.length !== 4) return null;
  const [emailB64, expiresRaw, nonce, sig] = parts;
  if (!emailB64 || !expiresRaw || !nonce || !sig) return null;
  const expiresAt = Number(expiresRaw);
  if (!Number.isFinite(expiresAt) || expiresAt < Math.floor(Date.now() / 1000)) {
    return null;
  }
  const payload = `${emailB64}.${expiresRaw}.${nonce}`;
  const expected = createHmac("sha256", resolvePrimalPortalExchangeSecret())
    .update(payload)
    .digest("hex");
  try {
    const a = Buffer.from(sig, "utf8");
    const b = Buffer.from(expected, "utf8");
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  let email: string;
  try {
    email = Buffer.from(emailB64, "base64url").toString("utf8").trim().toLowerCase();
  } catch {
    return null;
  }
  if (!email.includes("@")) return null;
  return { email, expiresAt, nonce };
}

export function isSafePortalReturnPath(path: string): boolean {
  const value = path.trim();
  if (!value.startsWith("/portal")) return false;
  if (value.includes("//") || value.includes(":\\")) return false;
  if (value.includes("@")) return false;
  return true;
}