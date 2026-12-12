/**
 * Preview deployment target for product certification (no localhost server).
 */
export function isPreviewProductCert(): boolean {
  return process.env.KXD_PREVIEW_PRODUCT_CERT === "1";
}

export function previewBaseUrl(): string {
  const base = process.env.QA_BASE_URL?.trim() || "";
  if (!base) {
    throw new Error("KXD_PREVIEW_PRODUCT_CERT=1 requires QA_BASE_URL (preview deployment origin).");
  }
  return base.replace(/\/$/, "");
}

export function previewCredentialsPath(): string {
  return (
    process.env.KXD_PREVIEW_QA_CREDENTIALS_PATH?.trim() ||
    process.env.KXD_QA_CREDENTIALS_PATH?.trim() ||
    "/tmp/kxd-preview-qa-credentials.json"
  );
}

export function vercelShareUrl(): string | null {
  const url = process.env.VERCEL_SHARE_URL?.trim();
  return url || null;
}