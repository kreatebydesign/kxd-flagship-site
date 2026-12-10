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
import type { CesModuleId } from "../lib/ces/types.ts";
import { buildDefaultCesProfileData } from "../lib/client-launch/defaults.ts";
import { WEBSITE_REVIEW_EXPERIENCE_MODULE } from "../lib/ces/modules/website-review/constants.ts";
import {
  WEBSITE_WORKSPACE_EXPERIENCE_MODULE,
  WEBSITE_WORKSPACE_REQUEST_TYPE,
} from "../lib/ces/modules/website-workspace/constants.ts";
import { createCalendarEvent } from "../lib/calendar/server.ts";
import {
  ensurePlaybooksSeeded,
  launchPlaybookRun,
  QUICK_LAUNCH_SLUGS,
} from "../lib/playbooks/index.ts";
import { staffActorFromUser } from "../lib/staff/actor.ts";
import {
  assignStaffDocumentFromTemplate,
  updateStaffDocumentTemplateStatus,
} from "../lib/staff-documents/data.ts";
import { createRealStaffDocumentTemplate } from "../lib/staff-documents/template-operator.ts";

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
    companyWebsite: CERT_CLIENT_WEBSITE,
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
const CERT_INQUIRY_KEY = "dev-cert-inquiry-001";
const CERT_CLIENT_WEBSITE = "https://dev-cert-harbor-wellness.example";

const CERT_CES_MODULES: CesModuleId[] = [
  "website-review",
  "website-workspace",
  "calendar",
  "leads",
  "inventory",
];

async function devUserId(
  payload: Awaited<ReturnType<typeof getPayload>>,
  tag: string,
): Promise<number> {
  const email = salesIntelligenceVerifyEmail(tag);
  const found = await payload.find({
    collection: "users",
    where: { email: { equals: email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (!found.docs[0]) throw new Error(`Missing dev user ${email}`);
  return Number(found.docs[0].id);
}

async function ensureStaffClientAssignment(
  payload: Awaited<ReturnType<typeof getPayload>>,
  staffUserId: number,
  clientId: number,
): Promise<void> {
  const existing = await payload.find({
    collection: "staff-client-assignments",
    where: {
      and: [{ staffUser: { equals: staffUserId } }, { client: { equals: clientId } }],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (existing.docs[0]) {
    await payload.update({
      collection: "staff-client-assignments",
      id: existing.docs[0].id,
      data: { active: true } as never,
      overrideAccess: true,
    });
    return;
  }
  await payload.create({
    collection: "staff-client-assignments",
    data: {
      staffUser: staffUserId,
      client: clientId,
      active: true,
    } as never,
    overrideAccess: true,
  });
}

async function ensureCertExperienceProfile(
  payload: Awaited<ReturnType<typeof getPayload>>,
  clientId: number,
  clientName: string,
  clientSlug: string,
): Promise<void> {
  const existing = await payload.find({
    collection: "client-experience-profiles",
    where: { client: { equals: clientId } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const base = buildDefaultCesProfileData({
    clientName,
    clientSlug,
    enabledModules: CERT_CES_MODULES,
  });
  const data = {
    ...base,
    profileName: `[DEV-CERT] ${clientName}`,
    client: clientId,
    status: "active",
    enabledModules: CERT_CES_MODULES,
  };
  if (existing.docs[0]) {
    await payload.update({
      collection: "client-experience-profiles",
      id: existing.docs[0].id,
      data: data as never,
      overrideAccess: true,
    });
  } else {
    await payload.create({
      collection: "client-experience-profiles",
      data: data as never,
      overrideAccess: true,
    });
  }
}

async function ensureCertContract(
  payload: Awaited<ReturnType<typeof getPayload>>,
  clientId: number,
  proposalId: number | null,
): Promise<{ contractId: number; contractPublicToken: string } | null> {
  const marker = "[DEV-CERT] Service agreement";
  const existing = await payload.find({
    collection: "contracts",
    where: { title: { equals: marker } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  let contractId: number;
  if (existing.docs[0]) {
    contractId = Number(existing.docs[0].id);
  } else {
    try {
      const created = await payload.create({
        collection: "contracts",
        data: {
          title: marker,
          client: clientId,
          proposal: proposalId ?? undefined,
          status: "draft",
          contractType: "service-agreement",
        } as never,
        overrideAccess: true,
      });
      contractId = Number(created.id);
    } catch {
      return null;
    }
  }
  try {
    await payload.update({
      collection: "contracts",
      id: contractId,
      data: { publicToken: CERT_CONTRACT_PUBLIC_TOKEN } as never,
      overrideAccess: true,
    });
  } catch {
    return null;
  }
  return { contractId, contractPublicToken: CERT_CONTRACT_PUBLIC_TOKEN };
}

async function ensureCertProposalConversion(
  payload: Awaited<ReturnType<typeof getPayload>>,
  clientId: number,
  proposalId: number | null,
): Promise<number | null> {
  if (!proposalId) return null;
  const marker = "[DEV-CERT] Proposal conversion";
  const existing = await payload.find({
    collection: "proposal-conversions",
    where: { title: { equals: marker } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (existing.docs[0]) return Number(existing.docs[0].id);
  try {
    const created = await payload.create({
      collection: "proposal-conversions",
      data: {
        title: marker,
        proposal: proposalId,
        client: clientId,
        status: "completed",
        conversionMode: "hybrid",
        convertedAt: new Date().toISOString(),
      } as never,
      overrideAccess: true,
    });
    return Number(created.id);
  } catch {
    return await firstDocId(payload, "proposal-conversions");
  }
}

async function ensureCertPlaybookRun(clientId: number): Promise<number | null> {
  try {
    await ensurePlaybooksSeeded();
    const result = await launchPlaybookRun({
      playbookSlug: QUICK_LAUNCH_SLUGS.onboarding,
      clientId,
    });
    if (!result.success || !result.runId) return null;
    return result.runId;
  } catch {
    return null;
  }
}

async function ensureCertStaffDocument(
  payload: Awaited<ReturnType<typeof getPayload>>,
  staffUserId: number,
): Promise<number | null> {
  const founderId = await devUserId(payload, "founder");
  const founder = await payload.findByID({
    collection: "users",
    id: founderId,
    depth: 0,
    overrideAccess: true,
  });
  const actor = staffActorFromUser(founder);
  if (!actor) return null;

  const marker = "[DEV-CERT] Staff policy acknowledgment";
  const existing = await payload.find({
    collection: "staff-documents",
    where: { title: { equals: marker } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (existing.docs[0]) return Number(existing.docs[0].id);

  try {
    const { id: templateId } = await createRealStaffDocumentTemplate({
      actor,
      title: marker,
      body: "Certification fixture policy body for isolated route smoke only.",
      kind: "policy-acknowledgment",
    });
    await updateStaffDocumentTemplateStatus({
      actor,
      templateId,
      status: "legal-review",
    });
    await updateStaffDocumentTemplateStatus({
      actor,
      templateId,
      status: "approved-for-use",
    });
    const { documentId } = await assignStaffDocumentFromTemplate({
      actor,
      templateId,
      staffUserId,
    });
    return documentId;
  } catch {
    return null;
  }
}

async function ensureCertCalendarEvent(
  payload: Awaited<ReturnType<typeof getPayload>>,
  clientId: number,
): Promise<string | null> {
  const existing = await payload.find({
    collection: "client-calendar-events",
    where: { sourceTitle: { equals: "[DEV-CERT] Track day" } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (existing.docs[0]) {
    const key = (existing.docs[0] as { eventKey?: string }).eventKey;
    return key ? String(key) : null;
  }
  const result = await createCalendarEvent(payload, {
    clientId,
    actor: "product-cert@kxd-sales-intelligence-verify.local",
    data: {
      sourceTitle: "[DEV-CERT] Track day",
      eventType: "track_day",
      startsOn: "2026-12-10",
      status: "scheduled",
      allDay: true,
    },
  });
  if (!result.ok) return null;
  return result.event.eventKey;
}

async function ensureCertClientInquiry(
  payload: Awaited<ReturnType<typeof getPayload>>,
  clientId: number,
  clientSlug: string,
): Promise<string | null> {
  const existing = await payload.find({
    collection: "client-inquiries",
    where: { inquiryKey: { equals: CERT_INQUIRY_KEY } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (existing.docs[0]) return CERT_INQUIRY_KEY;
  try {
    await payload.create({
      collection: "client-inquiries",
      data: {
        inquiryKey: CERT_INQUIRY_KEY,
        client: clientId,
        clientKey: clientSlug,
        channel: "form",
        receivedAt: new Date().toISOString(),
        contactName: "Cert Lead",
        contactEmail: "cert-lead@kxd-sales-intelligence-verify.local",
        messageSummary: "[DEV-CERT] Portal leads smoke inquiry.",
        operationalStatus: "new",
        verificationState: "unverified",
        qualificationState: "unreviewed",
        outcomeState: "open",
        reconciliationState: "not_applicable",
        leadQuality: "medium",
        disposition: "none",
      } as never,
      overrideAccess: true,
    });
    return CERT_INQUIRY_KEY;
  } catch {
    return null;
  }
}

async function ensureCertWebsiteReviewRequest(
  payload: Awaited<ReturnType<typeof getPayload>>,
  clientId: number,
): Promise<number | null> {
  const marker = "[DEV-CERT] Website review request";
  const existing = await payload.find({
    collection: "client-requests",
    where: { requestTitle: { equals: marker } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (existing.docs[0]) return Number(existing.docs[0].id);
  try {
    const created = await payload.create({
      collection: "client-requests",
      data: {
        requestTitle: marker,
        client: clientId,
        requestType: "update",
        status: "new",
        experienceModule: WEBSITE_REVIEW_EXPERIENCE_MODULE,
        requestDetails: "Certification fixture for portal website review detail.",
        reviewContext: {
          pagePath: "/",
          pageUrl: `${CERT_CLIENT_WEBSITE}/`,
        },
      } as never,
      overrideAccess: true,
    });
    return Number(created.id);
  } catch {
    return null;
  }
}

async function ensureCertWebsiteWorkspaceRequest(
  payload: Awaited<ReturnType<typeof getPayload>>,
  clientId: number,
): Promise<number | null> {
  const marker = "[DEV-CERT] Website workspace request";
  const existing = await payload.find({
    collection: "client-requests",
    where: { requestTitle: { equals: marker } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (existing.docs[0]) return Number(existing.docs[0].id);
  try {
    const created = await payload.create({
      collection: "client-requests",
      data: {
        requestTitle: marker,
        client: clientId,
        requestType: WEBSITE_WORKSPACE_REQUEST_TYPE,
        status: "new",
        experienceModule: WEBSITE_WORKSPACE_EXPERIENCE_MODULE,
        requestDetails: "Certification fixture for website workspace request detail.",
        reviewContext: {
          source: "website-workspace",
          pageSlug: "home",
          pageTitle: "Home",
          pagePath: "/",
          sectionId: "hero",
          sectionTitle: "Hero",
          current: { heading: "Before", body: "Before body" },
          requested: { heading: "After", body: "After body" },
          notes: "Cert smoke",
        },
      } as never,
      overrideAccess: true,
    });
    return Number(created.id);
  } catch {
    return null;
  }
}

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
        title: "[DEV-CERT] Fixture vehicle",
        slug: "dev-cert-fixture-vehicle",
        year: 2024,
        make: "Cert",
        model: "Fixture",
        vin: "DEVCERTVIN0000001",
        condition: "used",
        listingStatus: "available",
      } as never,
      overrideAccess: true,
    });
    return Number(created.id);
  } catch {
    return await firstDocId(payload, "client-inventory-vehicles");
  }
}

function certFixtureProcessEnv(): NodeJS.ProcessEnv {
  const sqlite =
    process.env.PAYLOAD_SQLITE_PATH?.trim() ||
    "file:./storage/qa/sales-intelligence-cert.sqlite";
  return {
    ...process.env,
    KXD_SALES_DEV_ISOLATED: "1",
    KXD_SERVER_ONLY_SHIM: "1",
    DATABASE_URI: "",
    DATABASE_URL: "",
    PAYLOAD_SQLITE_PATH: sqlite,
  };
}

async function main(): Promise<void> {
  assertSalesIntelligenceIsolatedDatabase();

  const certEnv = certFixtureProcessEnv();
  execSync("npm run seed:sales-intelligence-dev", { stdio: "inherit", env: certEnv });
  execSync("npm run seed:sales-intelligence-visual-review", { stdio: "inherit", env: certEnv });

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

  const bdsUserId = await devUserId(payload, "bds");
  await ensureStaffClientAssignment(payload, bdsUserId, primaryClientId);
  await ensureCertExperienceProfile(
    payload,
    primaryClientId,
    "[DEV-CERT] Harbor Wellness Studio",
    "dev-cert-harbor-wellness",
  );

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
  const contractBundle = await ensureCertContract(payload, primaryClientId, proposalId);
  const contractId = contractBundle?.contractId ?? null;
  const conversionId = await ensureCertProposalConversion(
    payload,
    primaryClientId,
    proposalId,
  );
  const documentId = await ensureCertStaffDocument(payload, bdsUserId);
  const playbookRunId = await ensureCertPlaybookRun(primaryClientId);
  const calendarEventKey = await ensureCertCalendarEvent(payload, primaryClientId);
  const inquiryKey = await ensureCertClientInquiry(
    payload,
    primaryClientId,
    "dev-cert-harbor-wellness",
  );
  const websiteReviewRequestId = await ensureCertWebsiteReviewRequest(payload, primaryClientId);
  const websiteWorkspaceRequestId = await ensureCertWebsiteWorkspaceRequest(
    payload,
    primaryClientId,
  );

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
      contractPublicToken: contractBundle?.contractPublicToken ?? null,
      calendarEventKey,
      inquiryKey,
      websiteReviewRequestId:
        websiteReviewRequestId != null ? String(websiteReviewRequestId) : null,
      websiteRevisionId:
        websiteReviewRequestId != null ? String(websiteReviewRequestId) : null,
      websitePageSlug: "home",
      websiteWorkspaceRequestId:
        websiteWorkspaceRequestId != null ? String(websiteWorkspaceRequestId) : null,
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