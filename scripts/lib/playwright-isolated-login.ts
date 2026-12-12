import assert from "node:assert/strict";
import type { APIRequestContext, BrowserContext, Page } from "playwright";

const CREDS_PATH =
  process.env.KXD_SALES_DEV_CREDENTIALS_PATH?.trim() ||
  "/tmp/kxd-sales-intelligence-dev-credentials.json";

export type IsolatedDevCreds = {
  credentials: {
    founder: { email: string; password: string };
    cds: { email: string; password: string };
    bds: { email: string; password: string };
    unauthorized?: { email: string; password: string };
  };
};

import fs from "node:fs";

export function loadIsolatedDevCreds(): IsolatedDevCreds {
  const raw = fs.readFileSync(CREDS_PATH, "utf8");
  return JSON.parse(raw) as IsolatedDevCreds;
}

/** Payload admin session via API (avoids dev-overlay click issues). */
export async function loginIsolatedAdmin(
  base: string,
  request: APIRequestContext,
  context: BrowserContext,
  cred: { email: string; password: string },
): Promise<void> {
  const res = await request.post(`${base}/api/users/login`, {
    data: { email: cred.email, password: cred.password },
    timeout: 120_000,
  });
  assert.equal(res.status(), 200, `login API failed: ${res.status()} ${await res.text()}`);
  const jar = await context.cookies();
  assert.ok(
    jar.some((c) => c.name.includes("payload") || c.name.includes("token")),
    "login should set session cookie",
  );
}

export async function assertFlagshipRuntimeProbe(
  page: Page,
  path: string,
): Promise<void> {
  return assertIsolatedStudioExperienceProbe(page, path);
}

/** Isolated dev must serve Product reset (preferred) or legacy Flagship — not Classic cream. */
export async function assertIsolatedStudioExperienceProbe(
  page: Page,
  path: string,
): Promise<void> {
  const probe = await page.evaluate(() => {
    const html = document.documentElement;
    const bgTarget = html instanceof Element ? html : document.body;
    const bg = bgTarget
      ? getComputedStyle(bgTarget).getPropertyValue("--kxd-os-bg-canvas").trim()
      : "";
    const root = html instanceof Element ? html : document.body;
    return {
      product: Boolean(root?.classList.contains("kxd-product-experience")),
      flagship: Boolean(root?.classList.contains("kxd-flagship-experience")),
      bg,
      isolatedMeta:
        document.querySelector('meta[name="kxd-isolated-dev"]')?.getAttribute("content") ?? null,
    };
  });
  assert.equal(probe.isolatedMeta, "1", `${path}: missing isolated-dev meta`);
  assert.ok(
    probe.product || probe.flagship,
    `${path}: expected kxd-product-experience or kxd-flagship-experience`,
  );
  assert.notEqual(probe.bg, "#f5f1e8", `${path}: classic cream canvas`);
  assert.notEqual(probe.bg, "", `${path}: empty canvas token`);
}