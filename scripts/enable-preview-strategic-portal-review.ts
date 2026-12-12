/**
 * Preview-only: enable client portal review for Primal strategic master agreement V5.8.
 * Does not enable signing, reissue links, or mutate production (ep-frosty-bonus guard).
 *
 *   KXD_SERVER_ONLY_SHIM=1 npx tsx --import ./scripts/shims/register-server-only.mjs \
 *     scripts/enable-preview-strategic-portal-review.ts
 */
import assert from "node:assert/strict";
import { mergeCertEnvIntoProcess } from "./lib/load-gitignored-cert-env.ts";

const PREVIEW_ENDPOINT_MARK = "ep-frosty-bonus";
const PREVIEW_CERT_CONTRACT_ID = Number(
  process.env.PREVIEW_STRATEGIC_CONTRACT_ID?.trim() || "9",
);

function databaseUri(): string {
  return (
    process.env.KXD_SALES_STAGING_DATABASE_URL?.trim() ||
    process.env.DATABASE_URI?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    ""
  );
}

function assertPreviewOnly(uri: string): void {
  assert.ok(uri.length > 0, "DATABASE_URI required");
  assert.ok(uri.includes(PREVIEW_ENDPOINT_MARK), `Refusing non-preview database`);
}

function primePayloadPostgresEnv(uri: string): void {
  process.env.DATABASE_URI = uri;
  process.env.DATABASE_URL = uri;
  delete process.env.PAYLOAD_SQLITE_PATH;
}

async function main(): Promise<void> {
  mergeCertEnvIntoProcess();
  const uri = databaseUri();
  assertPreviewOnly(uri);
  primePayloadPostgresEnv(uri);

  const { getPayload } = await import("payload");
  const { default: config } = await import("@payload-config");
  const { PRIMAL_CLIENT_SLUG } = await import("@/lib/ces/profile/primal");
  const { parseStrategicMasterAgreementPackage } = await import(
    "@/lib/strategic-master-agreement/parse-package"
  );
  const { loadStrategicMasterAgreementById, loadPortalStrategicMasterAgreement } = await import(
    "@/lib/strategic-master-agreement/load-contract"
  );

  const payload = await getPayload({ config });

  const clients = await payload.find({
    collection: "clients" as never,
    where: { slug: { equals: PRIMAL_CLIENT_SLUG } },
    limit: 1,
    overrideAccess: true,
  });
  const clientId = Number((clients.docs[0] as { id?: number } | undefined)?.id);
  assert.ok(Number.isFinite(clientId), `Client ${PRIMAL_CLIENT_SLUG} missing on preview`);

  const beforePkg = (await loadStrategicMasterAgreementById(PREVIEW_CERT_CONTRACT_ID, clientId))?.pkg;
  const hashBefore = beforePkg?.documentHashPreview ?? beforePkg?.documentHash ?? null;

  const contract = (await payload.findByID({
    collection: "contracts" as never,
    id: PREVIEW_CERT_CONTRACT_ID,
    depth: 0,
    overrideAccess: true,
  })) as Record<string, unknown>;

  const pkg = parseStrategicMasterAgreementPackage(contract.legalProvisions);
  assert.ok(pkg, "Strategic package missing on preview contract");
  assert.equal(pkg.agreementVersion, "5.8", "Expected V5.8 strategic agreement on preview");

  const legalProvisions = (contract.legalProvisions ?? {}) as Record<string, unknown>;
  const strategic = (legalProvisions.strategicMasterAgreement ?? {}) as Record<string, unknown>;

  await payload.update({
    collection: "contracts" as never,
    id: PREVIEW_CERT_CONTRACT_ID,
    overrideAccess: true,
    data: {
      legalProvisions: {
        ...legalProvisions,
        strategicMasterAgreement: {
          ...strategic,
          ...pkg,
          portalReviewEnabled: true,
          signingConfigured: strategic.signingConfigured === true ? true : false,
        },
      },
    },
  });

  const after = await loadPortalStrategicMasterAgreement(clientId);
  assert.ok(after, "Portal strategic agreement still unavailable after enable");
  const hashAfter = after.pkg.documentHashPreview ?? after.pkg.documentHash ?? null;
  assert.equal(hashBefore, hashAfter, "portalReviewEnabled must not mutate frozen document hash");

  console.log(
    JSON.stringify(
      {
        ok: true,
        previewEndpoint: PREVIEW_ENDPOINT_MARK,
        clientId,
        contractId: PREVIEW_CERT_CONTRACT_ID,
        agreementVersion: after.pkg.agreementVersion,
        portalReviewEnabled: true,
        signingConfigured: after.pkg.signingConfigured ?? false,
        documentHashPreview: hashAfter,
        hashUnchanged: true,
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});