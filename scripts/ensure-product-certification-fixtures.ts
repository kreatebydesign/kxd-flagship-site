/**
 * Isolated-only fixtures for product route certification (manifest on disk).
 */
import fs from "node:fs";
import { execSync } from "node:child_process";
import { getPayload } from "payload";
import config from "../payload.config.ts";
import {
  PRODUCT_CERT_MANIFEST_PATH,
  type ProductCertManifest,
} from "../lib/product-certification/cert-manifest.ts";
import { assertSalesIntelligenceIsolatedDatabase, salesIntelligenceVerifyEmail } from "../lib/sales-intelligence/dev/isolated-env.ts";
import {
  ensurePortalMembership,
  syncPortalUserLegacyClientAndPreference,
} from "../lib/portal/memberships.ts";
import { generateProposalNumber } from "../lib/sales/proposals.ts";
import { createGenesisSession } from "../lib/genesis/engine.ts";
import { seedTrainingCatalog } from "../lib/training/seed.ts";
import { createWorkItem } from "../lib/work/services.ts";

const PORTAL_CERT_EMAIL = "product-cert+portal@kxd-sales-intelligence-verify.local";
const PORTAL_CERT_PASSWORD = "CertPortal1!";
const PORTAL_PARTNER_CERT_EMAIL = "product-cert+partner@kxd-sales-intelligence-verify.local";
const PORTAL_PARTNER_CERT_PASSWORD = "CertPartner1!";

async function firstDocId(
  payload: Awaited<ReturnType<typeof getPayload>>,
  collection: string,
): Promise<number | null> {
  try {
    const result = await payload.find({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: collection as any,
      limit: 1,
      depth: 0,
      sort: "id",
      overrideAccess: true,
    });
    const doc = result.docs[0] as { id?: number } | undefined;
    return doc?.id != null ? Number(doc.id) : null;
  } catch {
    return null;
  }
}

async function upsertDevClient(
  payload: Awaited<ReturnType<typeof getPayload>>,
  spec: { name: string; slug: string },
): Promise<number> {
  const existing = await payload.find({
    collection: "clients",
    where: { slug: { equals: spec.slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const data = {
    name: spec.name,
    slug: spec.slug,
    status: "active",
  };
  if (existing.docs[0]) {
    await payload.update({
      collection: "clients",
      id: existing.docs[0].id,
      data: data as never,
      overrideAccess: true,
    });
    return Number(existing.docs[0].id);
  }
  const created = await payload.create({
    collection: "clients",
    data: data as never,
    overrideAccess: true,
  });
  return Number(created.id);
}

async function ensureProposal(
  payload: Awaited<ReturnType<typeof getPayload>>,
  leadId: number,
): Promise<number | null> {
  const existing = await payload.find({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    collection: "proposals" as any,
    where: { title: { equals: "[DEV-CERT] Product certification proposal" } },
    limit: 1,
    overrideAccess: true,
  });
  if (existing.docs[0]) return Number(existing.docs[0].id);

  const proposalNumber = await generateProposalNumber();
  try {
    const created = await payload.create({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: "proposals" as any,
      data: {
        title: "[DEV-CERT] Product certification proposal",
        proposalNumber,
        status: "draft",
        lead: leadId,
      } as never,
      overrideAccess: true,
    });
    return Number(created.id);
  } catch {
    return null;
  }
}

async function ensurePortalUser(
  payload: Awaited<ReturnType<typeof getPayload>>,
  clientId: number,
  clientSlug: string,
): Promise<{ email: string; password: string }> {
  const existing = await payload.find({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    collection: "portal-users" as any,
    where: { email: { equals: PORTAL_CERT_EMAIL } },
    limit: 1,
    overrideAccess: true,
  });

  let portalUserId: number;
  if (existing.docs[0]) {
    portalUserId = Number(existing.docs[0].id);
    await payload.update({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: "portal-users" as any,
      id: portalUserId,
      data: {
        email: PORTAL_CERT_EMAIL,
        displayName: "Cert Portal Client",
        password: PORTAL_CERT_PASSWORD,
        client: clientId,
        lastActiveClientId: clientId,
        accessMode: "client",
        active: true,
      } as never,
      overrideAccess: true,
    });
  } else {
    const created = await payload.create({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: "portal-users" as any,
      data: {
        email: PORTAL_CERT_EMAIL,
        displayName: "Cert Portal Client",
        password: PORTAL_CERT_PASSWORD,
        client: clientId,
        lastActiveClientId: clientId,
        accessMode: "client",
        active: true,
      } as never,
      overrideAccess: true,
    });
    portalUserId = Number(created.id);
  }

  await ensurePortalMembership({
    payload,
    portalUserId,
    clientId,
    isDefault: true,
  });
  await syncPortalUserLegacyClientAndPreference({
    payload,
    portalUserId,
    clientId,
  });

  return { email: PORTAL_CERT_EMAIL, password: PORTAL_CERT_PASSWORD };
}

async function ensureCertWebsiteAudit(
  payload: Awaited<ReturnType<typeof getPayload>>,
  clientId: number,
): Promise<number | null> {
  const marker = "[DEV-CERT] Website audit";
  const existing = await payload.find({
    collection: "website-audits",
    where: { company: { equals: marker } },
    limit: 1,
    overrideAccess: true,
  });
  if (existing.docs[0]) return Number(existing.docs[0].id);
  try {
    const created = await payload.create({
      collection: "website-audits",
      data: {
        name: "Cert Operator",
        email: "cert-audit@kxd-sales-intelligence-verify.local",
        company: marker,
        website: "https://dev-cert-harbor-wellness.example",
        client: clientId,
        reportStatus: "draft",
      } as never,
      overrideAccess: true,
    });
    return Number(created.id);
  } catch {
    return await firstDocId(payload, "website-audits");
  }
}

async function ensureCertGenesisSession(): Promise<number | null> {
  try {
    const session = await createGenesisSession({
      templateId: "standard-business",
      sessionLabel: "[DEV-CERT] Genesis session",
    });
    return session.id;
  } catch {
    return null;
  }
}

async function ensureCertMonthlyReport(
  payload: Awaited<ReturnType<typeof getPayload>>,
  clientId: number,
): Promise<number | null> {
  const existing = await payload.find({
    collection: "monthly-reports",
    where: { title: { equals: "[DEV-CERT] Monthly report" } },
    limit: 1,
    overrideAccess: true,
  });
  if (existing.docs[0]) return Number(existing.docs[0].id);
  try {
    const created = await payload.create({
      collection: "monthly-reports",
      data: {
        title: "[DEV-CERT] Monthly report",
        status: "published",
        approvalStatus: "approved",
        client: clientId,
        reportingMonth: 6,
        reportingYear: 2026,
        reportType: "monthly_marketing",
      } as never,
      overrideAccess: true,
    });
    return Number(created.id);
  } catch {
    return await firstDocId(payload, "monthly-reports");
  }
}

async function ensureCertPromoReel(
  payload: Awaited<ReturnType<typeof getPayload>>,
  clientId: number,
): Promise<number | null> {
  const certTitle = "[DEV-CERT] Website reel";
  const existing = await payload.find({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    collection: "promo-video-requests" as any,
    where: { videoTitle: { equals: certTitle } },
    limit: 1,
    overrideAccess: true,
  });
  if (existing.docs[0]) return Number(existing.docs[0].id);
  try {
    const created = await payload.create({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: "promo-video-requests" as any,
      data: {
        videoTitle: certTitle,
        client: clientId,
        isWebsiteReel: true,
        status: "new",
        videoType: "website-launch",
      } as never,
      overrideAccess: true,
    });
    return Number(created.id);
  } catch {
    return null;
  }
}

async function ensurePartnerCertUser(
  payload: Awaited<ReturnType<typeof getPayload>>,
): Promise<{ email: string; password: string; partnerProfileId: number } | null> {
  const existingUser = await payload.find({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    collection: "portal-users" as any,
    where: { email: { equals: PORTAL_PARTNER_CERT_EMAIL } },
    limit: 1,
    overrideAccess: true,
  });

  let portalUserId: number;
  if (existingUser.docs[0]) {
    portalUserId = Number(existingUser.docs[0].id);
    await payload.update({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: "portal-users" as any,
      id: portalUserId,
      data: {
        email: PORTAL_PARTNER_CERT_EMAIL,
        displayName: "Cert Partner",
        accessMode: "partner",
        active: true,
        password: PORTAL_PARTNER_CERT_PASSWORD,
        client: null,
      } as never,
      overrideAccess: true,
    });
  } else {
    const created = await payload.create({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: "portal-users" as any,
      data: {
        email: PORTAL_PARTNER_CERT_EMAIL,
        displayName: "Cert Partner",
        password: PORTAL_PARTNER_CERT_PASSWORD,
        accessMode: "partner",
        active: false,
      } as never,
      overrideAccess: true,
    });
    portalUserId = Number(created.id);
    await payload.update({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: "portal-users" as any,
      id: portalUserId,
      data: {
        active: true,
        password: PORTAL_PARTNER_CERT_PASSWORD,
      } as never,
      overrideAccess: true,
    });
  }

  const profileExisting = await payload.find({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    collection: "kxd-partner-profiles" as any,
    where: { displayName: { equals: "[DEV-CERT] Referral Partner" } },
    limit: 1,
    overrideAccess: true,
  });

  let partnerProfileId: number;
  if (profileExisting.docs[0]) {
    partnerProfileId = Number(profileExisting.docs[0].id);
    await payload.update({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: "kxd-partner-profiles" as any,
      id: partnerProfileId,
      data: {
        portalUser: portalUserId,
        displayName: "[DEV-CERT] Referral Partner",
        status: "active",
        directoryVisibility: "private",
      } as never,
      overrideAccess: true,
    });
  } else {
    const profile = await payload.create({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: "kxd-partner-profiles" as any,
      data: {
        portalUser: portalUserId,
        displayName: "[DEV-CERT] Referral Partner",
        status: "active",
        directoryVisibility: "private",
      } as never,
      overrideAccess: true,
    });
    partnerProfileId = Number(profile.id);
  }

  return {
    email: PORTAL_PARTNER_CERT_EMAIL,
    password: PORTAL_PARTNER_CERT_PASSWORD,
    partnerProfileId,
  };
}

async function ensurePartnerReferral(
  payload: Awaited<ReturnType<typeof getPayload>>,
  partnerProfileId: number,
): Promise<number | null> {
  const existing = await payload.find({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    collection: "partner-referrals" as any,
    where: { businessName: { equals: "[DEV-CERT] Partner lead" } },
    limit: 1,
    overrideAccess: true,
  });
  if (existing.docs[0]) return Number(existing.docs[0].id);
  try {
    const created = await payload.create({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      collection: "partner-referrals" as any,
      data: {
        businessName: "[DEV-CERT] Partner lead",
        contactName: "Cert Contact",
        sourcedByPartner: partnerProfileId,
        sourcedByPartnerName: "[DEV-CERT] Referral Partner",
        partnerVisibilityState: "submitted",
      } as never,
      overrideAccess: true,
    });
    return Number(created.id);
  } catch {
    return null;
  }
}

const CERT_PROPOSAL_PUBLIC_TOKEN = "kxd-dev-cert-proposal-public-token";
const CERT_CONTRACT_PUBLIC_TOKEN = "kxd-dev-cert-contract-public-token";

async function ensureCertWorkItem(clientId: number): Promise<number | null> {
  try {
    const work = await createWorkItem({
      title: "[DEV-CERT] Certification work item",
      clientId,
      source: "manual",
      category: "operations",
      createdBy: "product-cert@kxd-sales-intelligence-verify.local",
    });
    return work.id;
  } catch {
    return null;
  }
}

async function ensureProposalPublicToken(
  payload: Awaited<ReturnType<typeof getPayload>>,
  proposalId: number | null,
): Promise<string | null> {
  if (!proposalId) return null;
  try {
    await payload.update({
      collection: "proposals",
      id: proposalId,
      data: { publicToken: CERT_PROPOSAL_PUBLIC_TOKEN } as never,
      overrideAccess: true,
    });
    return CERT_PROPOSAL_PUBLIC_TOKEN;
  } catch {
    return null;
  }
}

async function ensureCertInventoryVehicle(
  payload: Awaited<ReturnType<typeof getPayload>>,
  clientId: number,
): Promise<number | null> {
  const existing = await payload.find({
    collection: "client-inventory-vehicles",
    where: { vin: { equals: "DEVCERTVIN0000001" } },
    limit: 1,
    overrideAccess: true,
  });
  if (existing.docs[0]) return Number(existing.docs[0].id);
  try {
    const created = await payload.create({
      collection: "client-inventory-vehicles",
      data: {
        client: clientId,
        year: 2024,
        make: "Cert",
        model: "Fixture",
        vin: "DEVCERTVIN0000001",
        status: "available",
      } as never,
      overrideAccess: true,
    });
    return Number(created.id);
  } catch {
    return await firstDocId(payload, "client-inventory-vehicles");
  }
}

async function main(): Promise<void> {
  assertSalesIntelligenceIsolatedDatabase();

  execSync("npm run seed:sales-intelligence-dev", { stdio: "inherit" });
  execSync("npm run seed:sales-intelligence-visual-review", { stdio: "inherit" });

  const reviewPath =
    process.env.KXD_SALES_REVIEW_MANIFEST_PATH?.trim() ||
    "/tmp/kxd-sales-intelligence-review-manifest.json";
  const review = JSON.parse(fs.readFileSync(reviewPath, "utf8")) as {
    leads: {
      bdsPrimaryLeadId: number;
      meetingPrepLeadId: number;
      cdsPrimaryLeadId?: number;
      cdsSecondaryLeadId?: number;
    };
  };

  const payload = await getPayload({ config });

  const primaryClientId = await upsertDevClient(payload, {
    name: "[DEV-CERT] Harbor Wellness Studio",
    slug: "dev-cert-harbor-wellness",
  });
  const secondaryClientId = await upsertDevClient(payload, {
    name: "[DEV-CERT] Summit Auto Detail",
    slug: "dev-cert-summit-auto",
  });

  const proposalId = await ensureProposal(payload, review.leads.bdsPrimaryLeadId);

  const portalCreds = await ensurePortalUser(payload, primaryClientId, "dev-cert-harbor-wellness");
  const partnerBundle = await ensurePartnerCertUser(payload);
  const partnerReferralId =
    partnerBundle != null
      ? await ensurePartnerReferral(payload, partnerBundle.partnerProfileId)
      : null;

  const auditId = await ensureCertWebsiteAudit(payload, primaryClientId);
  const genesisId = (await firstDocId(payload, "genesis-sessions")) ?? (await ensureCertGenesisSession());
  const reportId = await ensureCertMonthlyReport(payload, primaryClientId);
  const reelId = await ensureCertPromoReel(payload, primaryClientId);

  await seedTrainingCatalog(payload);
  const workId = await ensureCertWorkItem(primaryClientId);
  const proposalPublicToken = await ensureProposalPublicToken(payload, proposalId);
  const inventoryVehicleId = await ensureCertInventoryVehicle(payload, primaryClientId);
  const contractId = await firstDocId(payload, "contracts");
  const conversionId = await firstDocId(payload, "proposal-conversions");
  const documentId = await firstDocId(payload, "staff-documents");
  const playbookRunId = await firstDocId(payload, "playbook-runs");

  const manifest: ProductCertManifest = {
    version: 1,
    generatedAt: new Date().toISOString(),
    leads: {
      bdsPrimaryLeadId: review.leads.bdsPrimaryLeadId,
      meetingPrepLeadId: review.leads.meetingPrepLeadId,
      cdsPrimaryLeadId: review.leads.cdsPrimaryLeadId ?? 0,
    },
    clients: { primaryClientId, secondaryClientId },
    proposals: { proposalId },
    dynamic: {
      auditId,
      genesisId,
      playbookRunId,
      reelId,
      reportId,
      contractId,
      conversionId,
      documentId,
      inventoryVehicleId,
      partnerReferralId,
      workId,
      integrationProvider: "github",
      trainingPathSlug: "business-development-foundation",
      trainingLessonSlug: "bds-welcome-standards",
      proposalPublicToken,
      contractPublicToken: contractId ? CERT_CONTRACT_PUBLIC_TOKEN : null,
      calendarEventKey: null,
      inquiryKey: null,
      websiteReviewRequestId: null,
      websiteRevisionId: null,
      websitePageSlug: "home",
      websiteWorkspaceRequestId: null,
      clientSlug: "dev-cert-harbor-wellness",
      publicToken: proposalPublicToken,
    },
    portal: {
      clientUser: portalCreds,
      partnerUser: partnerBundle
        ? { email: partnerBundle.email, password: partnerBundle.password }
        : null,
      clientSlug: "dev-cert-harbor-wellness",
    },
  };

  fs.writeFileSync(PRODUCT_CERT_MANIFEST_PATH, JSON.stringify(manifest, null, 2));
  console.log(`Product certification manifest: ${PRODUCT_CERT_MANIFEST_PATH}`);
  console.log(JSON.stringify(manifest, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});