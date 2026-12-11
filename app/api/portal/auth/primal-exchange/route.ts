import { NextResponse } from "next/server";
import { createPortalSession } from "@/lib/portal/session";
import {
  isSafePortalReturnPath,
  parsePrimalPortalExchangeToken,
} from "@/lib/portal/primal-exchange";
import { consumePrimalExchangeNonce } from "@/lib/portal/primal-exchange-replay";
import { redeemPrimalPortalExchangeForEmail } from "@/lib/portal/primal-exchange-redeem";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token")?.trim() ?? "";
  const returnPathRaw = url.searchParams.get("return")?.trim() || "/portal";
  const returnPath = isSafePortalReturnPath(returnPathRaw) ? returnPathRaw : "/portal";

  const parsed = parsePrimalPortalExchangeToken(token);
  if (!parsed) {
    const login = new URL("/portal/login", url.origin);
    login.searchParams.set("error", "primal_exchange_invalid");
    return NextResponse.redirect(login, 302);
  }

  try {
    if (!consumePrimalExchangeNonce(parsed.nonce, parsed.exp)) {
      const login = new URL("/portal/login", url.origin);
      login.searchParams.set("error", "primal_exchange_replay");
      return NextResponse.redirect(login, 302);
    }

    const redeemed = await redeemPrimalPortalExchangeForEmail(parsed.email);
    if (!redeemed) {
      const login = new URL("/portal/login", url.origin);
      login.searchParams.set("error", "primal_exchange_unauthorized");
      return NextResponse.redirect(login, 302);
    }

    await createPortalSession(redeemed.portalUserId);
    return NextResponse.redirect(new URL(returnPath, url.origin), 302);
  } catch {
    return NextResponse.json(
      { error: "Primal portal exchange unavailable." },
      { status: 503 },
    );
  }
}