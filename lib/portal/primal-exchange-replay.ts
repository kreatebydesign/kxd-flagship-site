const consumedNonces = new Map<string, number>();

function purgeExpiredNonces(nowUnix: number): void {
  for (const [nonce, exp] of consumedNonces) {
    if (exp <= nowUnix) consumedNonces.delete(nonce);
  }
}

/** In-memory replay guard (preview / single-region). Swap for shared store in multi-instance production. */
export function consumePrimalExchangeNonce(nonce: string, expiresAtUnix: number): boolean {
  const token = nonce.trim();
  if (!token) return false;
  const now = Math.floor(Date.now() / 1000);
  purgeExpiredNonces(now);
  if (consumedNonces.has(token)) return false;
  if (expiresAtUnix <= now) return false;
  consumedNonces.set(token, expiresAtUnix);
  return true;
}