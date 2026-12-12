/**
 * Synthetic [DEV] prospects, activities, bookings, and achievements for founder visual review.
 */
import fs from "node:fs";
import { getPayload } from "payload";
import config from "../payload.config.ts";
import { assertSalesIntelligenceIsolatedDatabase, salesIntelligenceVerifyEmail } from "../lib/sales-intelligence/dev/isolated-env.ts";
import { awardAchievementEvent } from "../lib/sales-intelligence/performance/ledger.ts";
import { bookFounderMeetingFromStaff } from "../lib/sales-intelligence/scheduling/booking-service.ts";

const MANIFEST_PATH =
  process.env.KXD_SALES_REVIEW_MANIFEST_PATH?.trim() ||
  "/tmp/kxd-sales-intelligence-review-manifest.json";

async function userId(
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
  if (!found.docs[0]) throw new Error(`Missing dev user ${email}. Run seed:sales-intelligence-dev first.`);
  return Number(found.docs[0].id);
}

async function upsertDevLead(
  payload: Awaited<ReturnType<typeof getPayload>>,
  spec: {
    companyName: string;
    contactName: string;
    email: string;
    staffUserId: number;
    status: string;
    nextFollowUp: string;
    notes: string;
  },
): Promise<number> {
  const existing = await payload.find({
    collection: "sales-leads",
    where: { companyName: { equals: spec.companyName } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const data = {
    companyName: spec.companyName,
    contactName: spec.contactName,
    email: spec.email,
    status: spec.status,
    nextFollowUp: spec.nextFollowUp,
    notes: spec.notes,
    assignedStaffUser: spec.staffUserId,
    sourcedByStaffUser: spec.staffUserId,
    nextAction: "follow-up-tomorrow",
  };
  if (existing.docs[0]) {
    await payload.update({
      collection: "sales-leads",
      id: existing.docs[0].id,
      data: data as never,
      overrideAccess: true,
    });
    return Number(existing.docs[0].id);
  }
  const created = await payload.create({
    collection: "sales-leads",
    data: data as never,
    overrideAccess: true,
  });
  return Number(created.id);
}

async function main(): Promise<void> {
  assertSalesIntelligenceIsolatedDatabase();
  const payload = await getPayload({ config });
  const cdsUserId = await userId(payload, "cds");
  const bdsUserId = await userId(payload, "bds");

  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const nextWeek = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();

  const cdsLeadId = await upsertDevLead(payload, {
    companyName: "[DEV] Harbor Wellness Studio",
    contactName: "Jordan Lee",
    email: "dev-harbor-wellness@example.com",
    staffUserId: cdsUserId,
    status: "nurturing",
    nextFollowUp: tomorrow,
    notes: "Synthetic local record. Referral introduction; interested in premium website refresh.",
  });

  const cdsLead2 = await upsertDevLead(payload, {
    companyName: "[DEV] Red Maple Consulting",
    contactName: "Alex Chen",
    email: "dev-red-maple@example.com",
    staffUserId: cdsUserId,
    status: "discovery",
    nextFollowUp: nextWeek,
    notes: "Synthetic local record. Conversation about brand clarity and SEO.",
  });

  const bdsLeadId = await upsertDevLead(payload, {
    companyName: "[DEV] Summit Auto Detail",
    contactName: "Chris Ortiz",
    email: "dev-summit-auto@example.com",
    staffUserId: bdsUserId,
    status: "discovery",
    nextFollowUp: tomorrow,
    notes: "Synthetic outbound prospect for BDS review. Needs qualification on timeline.",
  });

  for (const spec of [
    { leadId: cdsLeadId, staffUserId: cdsUserId, title: "Intro call", summary: "[DEV] Warm referral conversation logged." },
    { leadId: bdsLeadId, staffUserId: bdsUserId, title: "Cold outreach", summary: "[DEV] Left voicemail and sent follow-up email." },
  ]) {
    await payload.create({
      collection: "sales-activities",
      data: {
        activityType: "call",
        title: spec.title,
        summary: spec.summary,
        lead: spec.leadId,
        occurredAt: new Date().toISOString(),
        recordedByStaffUser: spec.staffUserId,
      } as never,
      overrideAccess: true,
    });
  }

  process.env.KXD_SALES_BOOKING_PROVIDER = "test";
  delete process.env.KXD_SALES_BOOKING_LIVE;
  const slotStart = new Date(Date.now() + 96 * 60 * 60 * 1000).toISOString();
  const slotEnd = new Date(new Date(slotStart).getTime() + 30 * 60 * 1000).toISOString();
  await bookFounderMeetingFromStaff({
    leadId: cdsLeadId,
    staffUserId: cdsUserId,
    prospectEmail: "dev-harbor-wellness@example.com",
    prospectName: "Jordan Lee",
    companyName: "[DEV] Harbor Wellness Studio",
    slotStart,
    slotEnd,
    meetingType: "discovery",
    durationMinutes: 30,
  });

  await awardAchievementEvent({
    eventKind: "meaningfulConversation",
    staffUserId: cdsUserId,
    sourceEventKey: `dev-review:conversation:${cdsLeadId}`,
    sourceType: "activity",
    sourceLeadId: cdsLeadId,
    auditNote: "[DEV] Visual review fixture",
  });
  await awardAchievementEvent({
    eventKind: "qualifiedProspect",
    staffUserId: bdsUserId,
    sourceEventKey: `dev-review:prospect:${bdsLeadId}`,
    sourceType: "lead",
    sourceLeadId: bdsLeadId,
    auditNote: "[DEV] Visual review fixture",
  });

  const manifest = {
    users: {
      founderEmail: salesIntelligenceVerifyEmail("founder"),
      cdsUserId,
      bdsUserId,
    },
    leads: {
      cdsPrimaryLeadId: cdsLeadId,
      bdsPrimaryLeadId: bdsLeadId,
      meetingPrepLeadId: cdsLeadId,
      cdsSecondaryLeadId: cdsLead2,
    },
  };
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
  console.log(`Visual review manifest: ${MANIFEST_PATH}`);
  console.log(JSON.stringify(manifest, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});