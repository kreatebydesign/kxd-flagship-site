import fs from "node:fs";

export type ProductCertManifest = {
  version: 1;
  generatedAt: string;
  leads: {
    bdsPrimaryLeadId: number;
    meetingPrepLeadId: number;
    cdsPrimaryLeadId: number;
  };
  clients: {
    primaryClientId: number;
    secondaryClientId: number | null;
  };
  proposals: {
    proposalId: number | null;
  };
  dynamic: {
    auditId: number | null;
    genesisId: number | null;
    playbookRunId: number | null;
    reelId: number | null;
    reportId: number | null;
    contractId: number | null;
    conversionId: number | null;
    documentId: number | null;
    inventoryVehicleId: number | null;
    partnerReferralId: number | null;
    workId: number | null;
    integrationProvider: string | null;
    trainingPathSlug: string | null;
    trainingLessonSlug: string | null;
    proposalPublicToken: string | null;
    contractPublicToken: string | null;
    calendarEventKey: string | null;
    inquiryKey: string | null;
    websiteReviewRequestId: string | null;
    websiteRevisionId: string | null;
    websitePageSlug: string | null;
    websiteWorkspaceRequestId: string | null;
    clientSlug: string | null;
    publicToken: string | null;
  };
  portal: {
    clientUser: { email: string; password: string } | null;
    partnerUser: { email: string; password: string } | null;
    clientSlug: string | null;
  };
};

export const PRODUCT_CERT_MANIFEST_PATH =
  process.env.KXD_PRODUCT_CERT_MANIFEST_PATH?.trim() ||
  "/tmp/kxd-product-certification-manifest.json";

export function loadProductCertManifest(): ProductCertManifest | null {
  if (!fs.existsSync(PRODUCT_CERT_MANIFEST_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(PRODUCT_CERT_MANIFEST_PATH, "utf8")) as ProductCertManifest;
  } catch {
    return null;
  }
}