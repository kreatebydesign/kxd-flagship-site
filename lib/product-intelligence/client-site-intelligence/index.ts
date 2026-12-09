/**
 * Client Site Intelligence — Product Intelligence pack.
 *
 * Decision authorized. csi-v1-b sale + commission lifecycle shipped in production.
 * Overall V1 incomplete — csi-v1-c backfill and follow-on batches remain.
 */

export {
  CSI_IDS,
  CSI_RECORDED_AT,
  CSI_REVIEW_AT,
  CSI_V1A_RECORDED_AT,
  OTP_CARTS_LEAD_ATTRIBUTION_SHA,
  OTP_CARTS_PRODUCTION_URL,
} from "./ids";

export {
  CLIENT_SITE_INTELLIGENCE_IMPLEMENTATION_BATCHES,
  CLIENT_SITE_INTELLIGENCE_PI_VERDICT,
  CLIENT_SITE_INTELLIGENCE_PRE_BUILD_GATE,
  CLIENT_SITE_INTELLIGENCE_V1_SCOPE,
  MAJOR_CAPABILITY_PI_GATE,
} from "./architecture";

export {
  CLIENT_SITE_INTELLIGENCE_EVIDENCE,
  CLIENT_SITE_INTELLIGENCE_EVIDENCE_IDS,
} from "./evidence";

export {
  attachClientSiteIntelligenceMemory,
  loadClientSiteIntelligenceMemory,
  type ClientSiteIntelligenceMemoryPack,
} from "./memory";
