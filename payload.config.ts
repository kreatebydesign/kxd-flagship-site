import path from "path";
import { fileURLToPath } from "url";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import { loadEnv } from "payload/node";
import {
  generatePayloadMediaFileUrl,
  payloadMediaBlobToken,
  shouldEnablePayloadMediaBlobStorage,
} from "./lib/media/payload-storage.ts";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { buildConfig } from "payload";
import sharp from "sharp";

import { AutomationEvents } from "./payload/collections/AutomationEvents.ts";
import { AutomationNotifications } from "./payload/collections/AutomationNotifications.ts";
import { ClientSiteEvents } from "./payload/collections/ClientSiteEvents.ts";
import { ClientInquiries } from "./payload/collections/ClientInquiries.ts";
import { ClientLocations } from "./payload/collections/ClientLocations.ts";
import { BrandKitAssets } from "./payload/collections/BrandKitAssets.ts";
import { BrandKits } from "./payload/collections/BrandKits.ts";
import { CaseStudies } from "./payload/collections/CaseStudies.ts";
import { ClientCommunications } from "./payload/collections/ClientCommunications.ts";
import { ClientActions } from "./payload/collections/ClientActions.ts";
import { ClientInfrastructure } from "./payload/collections/ClientInfrastructure.ts";
import { ClientExperienceProfiles } from "./payload/collections/ClientExperienceProfiles.ts";
import { ClientLaunchDrafts } from "./payload/collections/ClientLaunchDrafts.ts";
import { ClientInventoryVehicles } from "./payload/collections/ClientInventoryVehicles.ts";
import { ClientCalendarEvents } from "./payload/collections/ClientCalendarEvents.ts";
import { ClientOnboarding } from "./payload/collections/ClientOnboarding.ts";
import { ClientTimelineEvents } from "./payload/collections/ClientTimelineEvents.ts";
import { ClientProjects } from "./payload/collections/ClientProjects.ts";
import { ClientRequests } from "./payload/collections/ClientRequests.ts";
import { ClientUpgradeRequests } from "./payload/collections/ClientUpgradeRequests.ts";
import { ClientServiceAssignments } from "./payload/collections/ClientServiceAssignments.ts";
import { QrCodes } from "./payload/collections/QrCodes.ts";
import { ClientReviewMedia } from "./payload/collections/ClientReviewMedia.ts";
import { ClientTasks } from "./payload/collections/ClientTasks.ts";
import { Work } from "./payload/collections/Work.ts";
import { WorkScheduleLinks } from "./payload/collections/WorkScheduleLinks.ts";
import { StaffClientAssignments } from "./payload/collections/StaffClientAssignments.ts";
import { StaffClientNotes } from "./payload/collections/StaffClientNotes.ts";
import { StaffResponsibilities } from "./payload/collections/StaffResponsibilities.ts";
import { StaffDayWrapups } from "./payload/collections/StaffDayWrapups.ts";
import { StaffHelpRequests } from "./payload/collections/StaffHelpRequests.ts";
import { StaffDocumentTemplates } from "./payload/collections/StaffDocumentTemplates.ts";
import { StaffDocuments } from "./payload/collections/StaffDocuments.ts";
import { StaffDocumentFiles } from "./payload/collections/StaffDocumentFiles.ts";
import { ProposalActivity } from "./payload/collections/ProposalActivity.ts";
import { ProposalConversions } from "./payload/collections/ProposalConversions.ts";
import { ContractTemplates } from "./payload/collections/ContractTemplates.ts";
import { Contracts } from "./payload/collections/Contracts.ts";
import { CommercialDocuments } from "./payload/collections/CommercialDocuments.ts";
import { ContractActivity } from "./payload/collections/ContractActivity.ts";
import { BillingProfiles } from "./payload/collections/BillingProfiles.ts";
import { RevenueEvents } from "./payload/collections/RevenueEvents.ts";
import { FinancialSnapshots } from "./payload/collections/FinancialSnapshots.ts";
import { PlatformEconomicsSnapshots } from "./payload/collections/PlatformEconomicsSnapshots.ts";
import { ClientFinancialHealth } from "./payload/collections/ClientFinancialHealth.ts";
import { ProposalApprovals } from "./payload/collections/ProposalApprovals.ts";
import { EstimateItems } from "./payload/collections/EstimateItems.ts";
import { ProposalTemplates } from "./payload/collections/ProposalTemplates.ts";
import { GenesisSessions } from "./payload/collections/GenesisSessions.ts";
import { WebsiteQAChecks } from "./payload/collections/WebsiteQAChecks.ts";
import { Clients } from "./payload/collections/Clients.ts";
import { ClientContacts } from "./payload/collections/ClientContacts.ts";
import { ClientRelationshipEvents } from "./payload/collections/ClientRelationshipEvents.ts";
import { ExecutiveClientProfiles } from "./payload/collections/ExecutiveClientProfiles.ts";
import { ExecutiveNotes } from "./payload/collections/ExecutiveNotes.ts";
import { BrainMemory } from "./payload/collections/BrainMemory.ts";
import { ExecutiveTimelineEvents } from "./payload/collections/ExecutiveTimelineEvents.ts";
import { ExecutiveActivityReads } from "./payload/collections/ExecutiveActivityReads.ts";
import { TrainingLearningPaths } from "./payload/collections/TrainingLearningPaths.ts";
import { TrainingLessons } from "./payload/collections/TrainingLessons.ts";
import { TrainingLearnerProgress } from "./payload/collections/TrainingLearnerProgress.ts";
import { InfrastructureCosts } from "./payload/collections/InfrastructureCosts.ts";
import { InfrastructureEvents } from "./payload/collections/InfrastructureEvents.ts";
import { CreativeAssets } from "./payload/collections/CreativeAssets.ts";
import { CreativeCampaigns } from "./payload/collections/CreativeCampaigns.ts";
import { FlyerRequests } from "./payload/collections/FlyerRequests.ts";
import { JuniorCreatorUsers } from "./payload/collections/JuniorCreatorUsers.ts";
import { JuniorCreatorShifts } from "./payload/collections/JuniorCreatorShifts.ts";
import { StaffTimeShifts } from "./payload/collections/StaffTimeShifts.ts";
import { StaffTimePunchEvents } from "./payload/collections/StaffTimePunchEvents.ts";
import { JuniorCreatorTasks } from "./payload/collections/JuniorCreatorTasks.ts";
import { Inquiries } from "./payload/collections/Inquiries.ts";
import { Insights } from "./payload/collections/Insights.ts";
import { Media } from "./payload/collections/Media.ts";
import { MonthlyReports } from "./payload/collections/MonthlyReports.ts";
import { MonthlyDeliverables } from "./payload/collections/MonthlyDeliverables.ts";
import { ReportingFacts } from "./payload/collections/ReportingFacts.ts";
import { ReportingSyncStates } from "./payload/collections/ReportingSyncStates.ts";
import { Playbooks } from "./payload/collections/Playbooks.ts";
import { PlaybookSteps } from "./payload/collections/PlaybookSteps.ts";
import { PlaybookRuns } from "./payload/collections/PlaybookRuns.ts";
import { ClientSuccessPlans } from "./payload/collections/ClientSuccessPlans.ts";
import { SuccessCheckIns } from "./payload/collections/SuccessCheckIns.ts";
import { Partners } from "./payload/collections/Partners.ts";
import { KxdPartnerProfiles } from "./payload/collections/KxdPartnerProfiles.ts";
import { KxdNetworkShowcase } from "./payload/collections/KxdNetworkShowcase.ts";
import { KxdPartnerInvitations } from "./payload/collections/KxdPartnerInvitations.ts";
import { PartnerReferrals } from "./payload/collections/PartnerReferrals.ts";
import { PartnerReferralNotes } from "./payload/collections/PartnerReferralNotes.ts";
import { PartnerEarnings } from "./payload/collections/PartnerEarnings.ts";
import { PartnerCommissionPolicies } from "./payload/collections/PartnerCommissionPolicies.ts";
import { PartnerBookingRequests } from "./payload/collections/PartnerBookingRequests.ts";
import { PortalUsers } from "./payload/collections/PortalUsers.ts";
import { PortalClientMemberships } from "./payload/collections/PortalClientMemberships.ts";
import { PortalInvitations } from "./payload/collections/PortalInvitations.ts";
import { PortalInvitationMemberships } from "./payload/collections/PortalInvitationMemberships.ts";
import { PortalPasskeys } from "./payload/collections/PortalPasskeys.ts";
import { PortalMfaSettings } from "./payload/collections/PortalMfaSettings.ts";
import { PortalRecoveryCodes } from "./payload/collections/PortalRecoveryCodes.ts";
import { PortalAuthChallenges } from "./payload/collections/PortalAuthChallenges.ts";
import { PortalSecurityEvents } from "./payload/collections/PortalSecurityEvents.ts";
import { ConnectOrganizations } from "./payload/collections/ConnectOrganizations.ts";
import { ConnectOrganizationMemberships } from "./payload/collections/ConnectOrganizationMemberships.ts";
import { ConnectUsageMeters } from "./payload/collections/ConnectUsageMeters.ts";
import { ConnectUsageIdempotency } from "./payload/collections/ConnectUsageIdempotency.ts";
import { ConnectAuditEvents } from "./payload/collections/ConnectAuditEvents.ts";
import { ConnectConversations } from "./payload/collections/ConnectConversations.ts";
import { ConnectConversationParticipants } from "./payload/collections/ConnectConversationParticipants.ts";
import { ConnectMessages } from "./payload/collections/ConnectMessages.ts";
import { PlatformApplications } from "./payload/collections/PlatformApplications.ts";
import { ProjectInquiries } from "./payload/collections/ProjectInquiries.ts";
import { Projects } from "./payload/collections/Projects.ts";
import { PromoVideoRequests } from "./payload/collections/PromoVideoRequests.ts";
import { ProposalAgreements } from "./payload/collections/ProposalAgreements.ts";
import { ProposalSections } from "./payload/collections/ProposalSections.ts";
import { ProposalViewEvents } from "./payload/collections/ProposalViewEvents.ts";
import { Proposals } from "./payload/collections/Proposals.ts";
import { ReportTemplates } from "./payload/collections/ReportTemplates.ts";
import { ResearchLeads } from "./payload/collections/ResearchLeads.ts";
import { Retainers } from "./payload/collections/Retainers.ts";
import { SalesActivities } from "./payload/collections/SalesActivities.ts";
import { SalesAchievementEvents } from "./payload/collections/SalesAchievementEvents.ts";
import { SalesMeetingBookings } from "./payload/collections/SalesMeetingBookings.ts";
import { SalesRadarReviews } from "./payload/collections/SalesRadarReviews.ts";
import { SalesLeads } from "./payload/collections/SalesLeads.ts";
import { SalesLeadAssignmentEvents } from "./payload/collections/SalesLeadAssignmentEvents.ts";
import { SalesProspectSuppressions } from "./payload/collections/SalesProspectSuppressions.ts";
import { KxdServiceCatalogItems } from "./payload/collections/KxdServiceCatalogItems.ts";
import { KxdBrandDocumentTemplates } from "./payload/collections/KxdBrandDocumentTemplates.ts";
import { Reviews } from "./payload/collections/Reviews.ts";
import { Services } from "./payload/collections/Services.ts";
import { SocialPostRequests } from "./payload/collections/SocialPostRequests.ts";
import { TeamMembers } from "./payload/collections/TeamMembers.ts";
import { Testimonials } from "./payload/collections/Testimonials.ts";
import { Users } from "./payload/collections/Users.ts";
import { WebsiteAudits } from "./payload/collections/WebsiteAudits.ts";
import { WebsiteAuditAttempts } from "./payload/collections/WebsiteAuditAttempts.ts";
import {
  KXD_OS_FAVICON_ICONS,
  KXD_OS_SHARE,
  kxdOsShareImageAbsoluteUrl,
} from "./lib/admin/kxd-os-share.ts";
import { resolvePayloadCsrfOrigins } from "./lib/payload/csrf-origins.ts";
import { SITE } from "./lib/site.ts";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

// Match Payload CLI / migrate: load .env.local before reading DATABASE_URI.
loadEnv(dirname);

// Prefer DATABASE_URI, fall back to DATABASE_URL.
// In Vercel, DATABASE_URI must be the Neon direct (non-pooled) URL.
// SQLite fallback is only reachable in local dev where both vars are absent.
const databaseUri =
  process.env.DATABASE_URI?.trim() || process.env.DATABASE_URL?.trim();

// Diagnostic — host only, no credentials.
let dbHost = "(none — SQLite fallback)";
if (databaseUri) {
  try {
    dbHost = new URL(databaseUri).hostname;
  } catch {
    dbHost = "(unparseable)";
  }
}
console.log("[KXD] Payload DB config loaded", {
  host: dbHost,
  NODE_ENV: process.env.NODE_ENV,
  VERCEL: Boolean(process.env.VERCEL),
});

const previewEndpointId =
  process.env.KXD_NEON_PREVIEW_ENDPOINT_ID?.trim() || "";
const productionNeonEndpointMarker = "ep-twilight-math";
if (process.env.VERCEL_ENV === "preview" && databaseUri) {
  if (dbHost.includes(productionNeonEndpointMarker)) {
    throw new Error(
      "[KXD] Preview deployment resolved production Neon host. Use preview-kxd-os branch env (see docs/KXD-OS-PREVIEW-DATABASE.md).",
    );
  }
  if (previewEndpointId && !dbHost.includes(previewEndpointId)) {
    throw new Error(
      `[KXD] Preview DATABASE target host does not match KXD_NEON_PREVIEW_ENDPOINT_ID (${previewEndpointId}). Refusing to start.`,
    );
  }
}

/** Dev-only fallback — never allowed on deployed production runtime. */
const PAYLOAD_DEV_SECRET_FALLBACK = "kxd-dev-secret-change-in-production";
const payloadSecret = process.env.PAYLOAD_SECRET?.trim() || "";
const isNextBuildPhase =
  process.env.NEXT_PHASE === "phase-production-build" ||
  process.env.NEXT_PHASE === "phase-export";
const isDeployedProductionRuntime =
  !isNextBuildPhase &&
  (process.env.VERCEL_ENV === "production" ||
    (process.env.NODE_ENV === "production" && Boolean(process.env.VERCEL)));

if (
  isDeployedProductionRuntime &&
  (!payloadSecret || payloadSecret === PAYLOAD_DEV_SECRET_FALLBACK)
) {
  throw new Error(
    "PAYLOAD_SECRET must be set to a strong random value in production. " +
      "The development fallback secret is not permitted.",
  );
}

const kxdOsShareImage = kxdOsShareImageAbsoluteUrl();

export default buildConfig({
  serverURL: SITE.url,
  csrf: resolvePayloadCsrfOrigins(),
  admin: {
    user: Users.slug,
    theme: "dark",
    meta: {
      title: "KXD OS",
      titleSuffix: " | Kreate by Design",
      description: KXD_OS_SHARE.description,
      defaultOGImageType: "off",
      icons: KXD_OS_FAVICON_ICONS,
      openGraph: {
        type: "website",
        siteName: KXD_OS_SHARE.siteName,
        title: KXD_OS_SHARE.title,
        description: KXD_OS_SHARE.description,
        images: [
          {
            url: kxdOsShareImage,
            width: 1200,
            height: 630,
            alt: KXD_OS_SHARE.title,
          },
        ],
      },
      twitter: {
        card: KXD_OS_SHARE.twitterCard,
        title: KXD_OS_SHARE.title,
        description: KXD_OS_SHARE.description,
        images: [kxdOsShareImage],
      },
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      graphics: {
        Logo: "./components/admin/PayloadLogo.tsx#PayloadLogo",
        Icon: "./components/admin/PayloadIcon.tsx#PayloadIcon",
      },
      views: {
        login: {
          Component: "./components/admin/KxdAdminLoginView.tsx#KxdAdminLoginView",
        },
      },
    },
  },
  collections: [
    // ── Portfolio & Content ──────────────────────────────────────────────────
    Projects,
    CaseStudies,
    Services,
    Testimonials,
    Reviews,
    Partners,
    TeamMembers,
    Insights,
    // ── Leads & Applications ─────────────────────────────────────────────────
    Inquiries,
    ProjectInquiries,
    PlatformApplications,
    WebsiteAudits,
    WebsiteAuditAttempts,
    ResearchLeads,
    PartnerReferrals,
    PartnerReferralNotes,
    PartnerBookingRequests,
    // ── KXD OS ───────────────────────────────────────────────────────────────
    Clients,
    ClientContacts,
    ClientRelationshipEvents,
    ExecutiveClientProfiles,
    ExecutiveNotes,
    BrainMemory,
    Retainers,
    ClientProjects,
    MonthlyDeliverables,
    ClientRequests,
    ClientUpgradeRequests,
    ClientServiceAssignments,
    QrCodes,
    ClientReviewMedia,
    ClientCommunications,
    ClientActions,
    ClientTasks,
    Work,
    WorkScheduleLinks,
    StaffResponsibilities,
    StaffClientAssignments,
    StaffClientNotes,
    StaffDayWrapups,
    StaffHelpRequests,
    StaffDocumentTemplates,
    StaffDocuments,
    StaffDocumentFiles,
    GenesisSessions,
    WebsiteQAChecks,
    ClientOnboarding,
    ClientExperienceProfiles,
    ClientLaunchDrafts,
    ClientInventoryVehicles,
    ClientCalendarEvents,
    ClientTimelineEvents,
    ExecutiveTimelineEvents,
    ExecutiveActivityReads,
    TrainingLearningPaths,
    TrainingLessons,
    TrainingLearnerProgress,
    AutomationEvents,
    AutomationNotifications,
    ClientSiteEvents,
    ClientInquiries,
    ClientLocations,
    Playbooks,
    PlaybookSteps,
    PlaybookRuns,
    ClientSuccessPlans,
    SuccessCheckIns,
    SalesLeads,
    SalesLeadAssignmentEvents,
    SalesProspectSuppressions,
    KxdServiceCatalogItems,
    KxdBrandDocumentTemplates,
    Proposals,
    ProposalTemplates,
    ProposalSections,
    EstimateItems,
    ProposalApprovals,
    ProposalActivity,
    ProposalConversions,
    ContractTemplates,
    Contracts,
    CommercialDocuments,
    ContractActivity,
    BillingProfiles,
    RevenueEvents,
    FinancialSnapshots,
    PlatformEconomicsSnapshots,
    ClientFinancialHealth,
    ProposalAgreements,
    ProposalViewEvents,
    SalesActivities,
    SalesMeetingBookings,
    SalesAchievementEvents,
    SalesRadarReviews,
    MonthlyReports,
    ReportingFacts,
    ReportingSyncStates,
    ReportTemplates,
    ClientInfrastructure,
    InfrastructureEvents,
    InfrastructureCosts,
    // ── Creative Engine ──────────────────────────────────────────────────────
    CreativeCampaigns,
    BrandKits,
    BrandKitAssets,
    FlyerRequests,
    PromoVideoRequests,
    SocialPostRequests,
    CreativeAssets,
    // ── System ───────────────────────────────────────────────────────────────
    Media,
    Users,
    PortalUsers,
    KxdPartnerProfiles,
    KxdNetworkShowcase,
    KxdPartnerInvitations,
    PartnerEarnings,
    PartnerCommissionPolicies,
    PortalClientMemberships,
    PortalInvitations,
    PortalInvitationMemberships,
    PortalPasskeys,
    PortalMfaSettings,
    PortalRecoveryCodes,
    PortalAuthChallenges,
    PortalSecurityEvents,
    ConnectOrganizations,
    ConnectOrganizationMemberships,
    ConnectUsageMeters,
    ConnectUsageIdempotency,
    ConnectAuditEvents,
    ConnectConversations,
    ConnectConversationParticipants,
    ConnectMessages,
    JuniorCreatorUsers,
    JuniorCreatorShifts,
    JuniorCreatorTasks,
    StaffTimeShifts,
    StaffTimePunchEvents,
  ],
  editor: lexicalEditor(),
  i18n: {
    translations: {
      en: {
        authentication: {
          login: "Enter KXD OS",
        },
      },
    },
  },
  secret: payloadSecret || PAYLOAD_DEV_SECRET_FALLBACK,
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: databaseUri
    ? postgresAdapter({
        pool: {
          connectionString: databaseUri,
        },
        // push: false prevents Drizzle's dev-mode schema-push from running.
        // Drizzle push generates invalid DDL against Neon Postgres:
        //   ALTER TABLE "creative_campaigns_platforms" ALTER COLUMN "id" SET DATA TYPE serial
        // `serial` is a CREATE-time pseudo-type — not valid in ALTER COLUMN SET DATA TYPE.
        // All schema changes go through explicit migrations (npm run migrate).
        push: false,
        // migrationDir kept for CLI use (npm run migrate).
        // prodMigrations intentionally removed — all migrations have been
        // applied manually and are confirmed in the payload_migrations table.
        // Running prodMigrations on every cold start was causing Vercel Lambda
        // init to hang while Payload acquired a DB lock and traversed migrations.
        migrationDir: path.resolve(dirname, "migrations"),
      })
    : sqliteAdapter({
        client: {
          url: process.env.PAYLOAD_SQLITE_PATH || "file:./.payload/kxd.sqlite",
        },
        push: true,
      }),
  sharp,
  plugins: [
    vercelBlobStorage({
      enabled: shouldEnablePayloadMediaBlobStorage(),
      token: payloadMediaBlobToken(),
      addRandomSuffix: true,
      collections: {
        media: {
          disablePayloadAccessControl: true,
          generateFileURL: ({ filename }) => generatePayloadMediaFileUrl({ filename }),
        },
      },
    }),
  ],
});
