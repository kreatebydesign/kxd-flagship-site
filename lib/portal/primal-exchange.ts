import { createHmac, timingSafeEqual } from "crypto";

export const PRIMAL_PORTAL_EXCHANGE_ISSUER = "primal-motorsports-platform";
export const PRIMAL_PORTAL_EXCHANGE_AUDIENCE = "kxd-client-portal";

export type PrimalPortalExchangeClaims = {
  iss: string;
  aud: string;
  email: string;
  staffId: string;
  exp: number;
  nonce: string;
};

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

export function parsePrimalPortalExchangeToken(
  token: string,
): PrimalPortalExchangeClaims | null {
  if (!token?.trim()) return null;
  const parts = token.trim().split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;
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
  let claims: PrimalPortalExchangeClaims;
  try {
    claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as PrimalPortalExchangeClaims;
  } catch {
    return null;
  }
  if (claims.iss !== PRIMAL_PORTAL_EXCHANGE_ISSUER) return null;
  if (claims.aud !== PRIMAL_PORTAL_EXCHANGE_AUDIENCE) return null;
  if (!claims.email?.includes("@") || !claims.staffId?.trim()) return null;
  if (!claims.nonce?.trim()) return null;
  if (!Number.isFinite(claims.exp) || claims.exp < Math.floor(Date.now() / 1000)) {
    return null;
  }
  return {
    ...claims,
    email: claims.email.trim().toLowerCase(),
    staffId: claims.staffId.trim(),
    nonce: claims.nonce.trim(),
  };
}

export function isSafePortalReturnPath(path: string): boolean {
  const value = path.trim();
  if (!value.startsWith("/portal")) return false;
  if (value.includes("//") || value.includes(":\\")) return false;
  if (value.includes("@")) return false;
  return true;
}