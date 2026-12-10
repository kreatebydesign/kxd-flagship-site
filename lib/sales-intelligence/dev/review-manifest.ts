import "server-only";

import fs from "node:fs";
import { getPayload } from "payload";
import config from "@payload-config";
import { salesIntelligenceVerifyEmail } from "./isolated-env";

export type SalesReviewManifest = {
  users: {
    founderEmail: string;
    cdsUserId: number;
    bdsUserId: number;
  };
  leads: {
    cdsPrimaryLeadId: number;
    bdsPrimaryLeadId: number;
    meetingPrepLeadId: number;
  };
};

const MANIFEST_PATH =
  process.env.KXD_SALES_REVIEW_MANIFEST_PATH?.trim() ||
  "/tmp/kxd-sales-intelligence-review-manifest.json";

export async function loadSalesReviewManifest(): Promise<SalesReviewManifest | null> {
  if (fs.existsSync(MANIFEST_PATH)) {
    try {
      return JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8")) as SalesReviewManifest;
    } catch {
      /* fall through */
    }
  }

  if (process.env.KXD_SALES_DEV_ISOLATED !== "1") return null;

  const payload = await getPayload({ config });
  async function userId(tag: string): Promise<number | null> {
    const email = salesIntelligenceVerifyEmail(tag);
    const found = await payload.find({
      collection: "users",
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    return found.docs[0] ? Number(found.docs[0].id) : null;
  }

  const cdsUserId = await userId("cds");
  const bdsUserId = await userId("bds");
  if (!cdsUserId || !bdsUserId) return null;

  const devLead = await payload.find({
    collection: "sales-leads",
    where: { companyName: { contains: "[DEV]" } },
    limit: 10,
    depth: 0,
    overrideAccess: true,
  });

  const cdsLead = devLead.docs.find(
    (d) => Number((d as { assignedStaffUser?: number }).assignedStaffUser) === cdsUserId,
  );
  const bdsLead = devLead.docs.find(
    (d) => Number((d as { assignedStaffUser?: number }).assignedStaffUser) === bdsUserId,
  );

  return {
    users: {
      founderEmail: salesIntelligenceVerifyEmail("founder"),
      cdsUserId,
      bdsUserId,
    },
    leads: {
      cdsPrimaryLeadId: cdsLead ? Number(cdsLead.id) : 0,
      bdsPrimaryLeadId: bdsLead ? Number(bdsLead.id) : 0,
      meetingPrepLeadId: cdsLead ? Number(cdsLead.id) : 0,
    },
  };
}