import assert from "node:assert/strict";
import type { APIRequestContext, BrowserContext } from "playwright";

export async function loginPortalUser(
  base: string,
  request: APIRequestContext,
  context: BrowserContext,
  cred: { email: string; password: string },
): Promise<void> {
  const res = await request.post(`${base}/api/portal/auth/login`, {
    data: { email: cred.email, password: cred.password },
    timeout: 120_000,
  });
  assert.equal(res.status(), 200, `portal login failed: ${res.status()} ${await res.text()}`);
  const jar = await context.cookies();
  assert.ok(
    jar.some((c) => c.name === "kxd-portal-session" || c.name.includes("portal")),
    "portal login should set session cookie",
  );
}

export async function assertPortalFamilyProbe(
  page: import("playwright").Page,
  path: string,
): Promise<void> {
  const probe = await page.evaluate(() => ({
    portalFamily: document.documentElement.classList.contains("kxd-product-family-portal"),
    product: document.documentElement.classList.contains("kxd-product-experience"),
  }));
  assert.ok(
    probe.portalFamily || probe.product,
    `${path}: expected portal product family or product experience class`,
  );
}