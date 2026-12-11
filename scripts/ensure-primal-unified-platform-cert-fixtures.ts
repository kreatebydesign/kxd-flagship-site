/**
 * Preview-only fixtures for Release B unified management certification.
 * Requires authorized preview-kxd-os Postgres (ep-frosty-bonus).
 *
 *   node --env-file="../../kxd-os-primary/.credentials/kxd-sales-staging-cert.env" \
 *     --import tsx scripts/ensure-primal-unified-platform-cert-fixtures.ts
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { getPayload } from "payload";
import config from "../payload.config";
import { PRIMAL_CLIENT_SLUG } from "@/lib/ces/profile/primal";
import {
  ensurePortalMembership,
  syncPortalUserLegacyClientAndPreference,
} from "@/lib/portal/memberships";

const PREVIEW_ENDPOINT_MARK = "ep-frosty-bonus";
const DEFAULT_EMAIL = "jb-equiv-unified-cert@preview.primalmgmt.kxd.local";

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
  assert.ok(
    uri.includes(PREVIEW_ENDPOINT_MARK),
    `Refusing non-preview database (expected ${PREVIEW_ENDPOINT_MARK})`,
  );
  assert.notEqual(
    process.env.KXD_SALES_STAGING_POSTGRES_CERTIFY?.trim(),
    "0",
    "Set KXD_SALES_STAGING_POSTGRES_CERTIFY=1 to authorize preview writes",
  );
}

async function resolveClientId(
  payload: Awaited<ReturnType<typeof getPayload>>,
): Promise<number> {
  const result = await payload.find({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    collection: "clients" as any,
    where: { slug: { equals: PRIMAL_CLIENT_SLUG } },
    limit: 1,
    overrideAccess: true,
  });
  const id = Number((result.docs[0] as { id?: number } | undefined)?.id);
  assert.ok(Number.isFinite(id), `Primal client ${PRIMAL_CLIENT_SLUG} not found on preview`);
  return id;
}

async function ensureCertPortalUser(
  payload: Awaited<ReturnType<typeof getPayload>>,
  clientId: number,
  email: string,
  password: string,
): Promise<number> {
  const existing = await payload.find({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    collection: "portal-users" as any,
    where: { email: { equals: email } },
    limit: 1,
    overrideAccess: true,
  });

  let portalUserId: number;
  const displayName = "JB-equivalent cert (preview)";

  if (existing.docs.length > 0) {
    portalUserId = (existing.docs[0] as { id: number }).id;
    await payload.update({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: "portal-users" as any,
      id: portalUserId,
      overrideAccess: true,
      data: {
        email,
        displayName,
        active: true,
        client: clientId,
        lastActiveClientId: clientId,
        password,
      },
    });
  } else {
    const created = await payload.create({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: "portal-users" as any,
      overrideAccess: true,
      data: {
        email,
        displayName,
        active: true,
        client: clientId,
        lastActiveClientId: clientId,
        password,
      },
    });
    portalUserId = (created as { id: number }).id;
  }

  await ensurePortalMembership({
    payload,
    portalUserId,
    clientId,
    role: "client-admin",
    isDefault: true,
  });
  await syncPortalUserLegacyClientAndPreference({
    portalUserId,
    clientId,
    payload,
  });

  return portalUserId;
}

async function ensureRadicalCupPreviewFixture(
  payload: Awaited<ReturnType<typeof getPayload>>,
  clientId: number,
): Promise<string> {
  const eventKey = "cert-preview-radical-cup-chip-20261210";
  const collection = "client-calendar-events";
  const existing = await payload.find({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    collection: collection as any,
    where: { eventKey: { equals: eventKey } },
    limit: 1,
    overrideAccess: true,
  });

  const data = {
    eventKey,
    client: clientId,
    title: "Cert preview · Radical Cup chip",
    eventType: "radical_cup",
    status: "scheduled",
    startsOn: "2027-10-15",
    endsOn: "2027-10-15",
    listedOnWebsite: false,
    venueName: "Certification Venue",
    venueState: "FL",
    venueCity: "Sebring",
    sourceSystem: "manual",
  };

  if (existing.docs.length > 0) {
    await payload.update({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: collection as any,
      id: (existing.docs[0] as { id: number }).id,
      overrideAccess: true,
      data,
    });
  } else {
    await payload.create({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: collection as any,
      overrideAccess: true,
      data,
    });
  }

  return eventKey;
}

async function main(): Promise<void> {
  const uri = databaseUri();
  assertPreviewOnly(uri);

  const email = (process.env.PRIMAL_JB_EQUIV_CERT_EMAIL?.trim() || DEFAULT_EMAIL).toLowerCase();
  const password = process.env.PRIMAL_JB_EQUIV_CERT_PASSWORD?.trim();
  assert.ok(password && password.length >= 12, "Set PRIMAL_JB_EQUIV_CERT_PASSWORD (12+ chars)");

  const payload = await getPayload({ config });
  const clientId = await resolveClientId(payload);
  const portalUserId = await ensureCertPortalUser(payload, clientId, email, password);
  const radicalCupEventKey = await ensureRadicalCupPreviewFixture(payload, clientId);

  const outDir = path.resolve(process.cwd(), "storage/qa");
  fs.mkdirSync(outDir, { recursive: true });
  const manifestPath = path.join(outDir, "primal-unified-platform-cert-manifest.json");
  const manifest = {
    generatedAt: new Date().toISOString(),
    previewEndpoint: PREVIEW_ENDPOINT_MARK,
    primalClientSlug: PRIMAL_CLIENT_SLUG,
    portalUserId,
    certEmail: email,
    radicalCupEventKey,
    staffAlignmentNote:
      "Primal preview staff login must use the same certEmail for portal bridge redemption.",
  };
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  console.log(`OK: wrote ${manifestPath}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});