import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium, type Browser, type BrowserContext } from "playwright";
import {
  previewBaseUrl,
  previewCredentialsPath,
  vercelShareUrl,
} from "./preview-product-cert-env.ts";

type PreviewUsers = {
  operator?: { email: string; password: string };
  bds?: { email: string; password: string };
  bdsOther?: { email: string; password: string };
};

export function loadPreviewQaUsers(): PreviewUsers {
  const raw = JSON.parse(fs.readFileSync(previewCredentialsPath(), "utf8")) as {
    users?: PreviewUsers;
  };
  return raw.users ?? {};
}

async function establishPreviewDeploymentProtection(context: BrowserContext): Promise<void> {
  const share = vercelShareUrl();
  if (!share) return;
  const page = await context.newPage();
  await page.goto(share, { waitUntil: "domcontentloaded", timeout: 120_000 });
  await page.close();
}

/** Re-run after `context.clearCookies()` so Vercel deployment protection still allows API login. */
export async function reopenPreviewDeploymentProtection(
  context: BrowserContext,
): Promise<void> {
  await establishPreviewDeploymentProtection(context);
}

export async function launchPreviewContext(viewport?: {
  width: number;
  height: number;
}): Promise<{ browser: Browser; context: BrowserContext }> {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext(
    viewport ? { viewport } : { viewport: { width: 1440, height: 900 } },
  );
  await establishPreviewDeploymentProtection(context);
  return { browser, context };
}

export async function loginPreviewOperator(context: BrowserContext): Promise<void> {
  const users = loadPreviewQaUsers();
  const operator = users.operator;
  assert.ok(operator?.email && operator.password, "preview operator credentials required");
  const base = previewBaseUrl();
  const res = await context.request.post(`${base}/api/users/login`, {
    data: { email: operator.email, password: operator.password },
  });
  assert.equal(res.status(), 200, `preview operator login failed: ${res.status()}`);
}

export async function loginPreviewBds(context: BrowserContext): Promise<void> {
  const users = loadPreviewQaUsers();
  const bds = users.bds;
  assert.ok(bds?.email && bds.password, "preview bds credentials required");
  const base = previewBaseUrl();
  const res = await context.request.post(`${base}/api/users/login`, {
    data: { email: bds.email, password: bds.password },
  });
  assert.equal(res.status(), 200, `preview bds login failed: ${res.status()}`);
}