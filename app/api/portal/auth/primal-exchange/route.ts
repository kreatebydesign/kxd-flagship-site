import { NextResponse } from "next/server";
import {
  isPrimalManagementBridgeQuery,
  PRIMAL_BUSINESS_MGMT_DEST_COOKIE,
  PRIMAL_BUSINESS_MGMT_RETURN_COOKIE,
  PRIMAL_BUSINESS_MGMT_SESSION_COOKIE,
  normalizePrimalManagementDestPath,
  primalBusinessManagementCookieOptions,
  resolvePrimalBusinessManagementReturnUrl,
} from "@/lib/portal/primal-management-bridge";
import { applyPortalSessionCookie } from "@/lib/portal/session";
import {
  isSafePortalReturnPath,
  parsePrimalPortalExchangeToken,
} from "@/lib/portal/primal-exchange";
import { consumePrimalExchangeNonce } from "@/lib/portal/primal-exchange-replay";
import { redeemPrimalPortalExchangeForEmail } from "@/lib/portal/primal-exchange-redeem";
import { completePortalWelcome } from "@/lib/portal/welcome";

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

    const returnUrl = new URL(returnPath, url.origin);
    const primalManagementBridge = isPrimalManagementBridgeQuery(returnUrl.searchParams);

    if (primalManagementBridge) {
      await completePortalWelcome(redeemed.portalUserId);
    }

    const response = NextResponse.redirect(returnUrl, 302);
    await applyPortalSessionCookie(response, redeemed.portalUserId);

    if (primalManagementBridge) {
      const managementReturn = resolvePrimalBusinessManagementReturnUrl();
      const options = primalBusinessManagementCookieOptions();
      response.cookies.set(PRIMAL_BUSINESS_MGMT_SESSION_COOKIE, "1", options);
      const destPath = normalizePrimalManagementDestPath(returnPath);
      if (destPath) {
        response.cookies.set(PRIMAL_BUSINESS_MGMT_DEST_COOKIE, destPath, options);
      }
      if (managementReturn) {
        response.cookies.set(PRIMAL_BUSINESS_MGMT_RETURN_COOKIE, managementReturn, options);
      }
    }

    return response;
  } catch {
    return NextResponse.json(
      { error: "Primal portal exchange unavailable." },
      { status: 503 },
    );
  }
}