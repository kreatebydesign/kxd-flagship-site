/**
 * Notice contacts sourced from KXD OS business records (portal/staff assignments).
 * Update when verified mailing addresses are confirmed.
 */

export const KREATE_NOTICE = {
  entity: "Kreate by Design, LLC",
  attention: "Matthew Lunger",
  email: "matt@kreatebydesign.com",
} as const;

export const PRIMAL_RACING_GROUP_NOTICE = {
  entity: "Primal Racing Group LLC",
  attention: "JB Layman",
  email: "jb.layman@primalmotorsports.com",
} as const;

export const PRIMAL_MOTORSPORTS_INC_NOTICE = {
  entity: "Primal Motorsports Inc.",
  attention: "JB Layman",
  email: "jb.layman@primalmotorsports.com",
} as const;

export function formatStrategicAgreementNoticesParagraph(): string {
  return `Notices shall be sent to the following business contacts (email constitutes effective notice when permitted by applicable law): ${KREATE_NOTICE.entity}, Attention: ${KREATE_NOTICE.attention}, ${KREATE_NOTICE.email}; ${PRIMAL_RACING_GROUP_NOTICE.entity}, Attention: ${PRIMAL_RACING_GROUP_NOTICE.attention}, ${PRIMAL_RACING_GROUP_NOTICE.email}; ${PRIMAL_MOTORSPORTS_INC_NOTICE.entity}, Attention: ${PRIMAL_MOTORSPORTS_INC_NOTICE.attention}, ${PRIMAL_MOTORSPORTS_INC_NOTICE.email}.`;
}