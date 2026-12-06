/**
 * Active KXD sales organization — eligibility for inbound assignment, scoreboards,
 * and campaign planning. Historical records and referral-only partners are unchanged.
 */
import type { StaffActor, StaffRoleId } from "@/lib/staff/types";
import { actorHasStaffCapability } from "@/lib/staff/permissions";

/** Roles that may receive assigned prospects and appear on the shared sales scoreboard. */
export const ACTIVE_INBOUND_SALES_STAFF_ROLES: readonly StaffRoleId[] = [
  "business_development_specialist",
  "client_development_specialist",
  "business_development_coordinator",
] as const;

export function isActiveInboundSalesStaffRole(role: StaffRoleId): boolean {
  return (ACTIVE_INBOUND_SALES_STAFF_ROLES as readonly string[]).includes(role);
}

/**
 * Operator is an active sales team member when onboarded, in an approved sales role,
 * and holds sales management capability. Users without `staff.sales.manage` (including
 * non-sales staff and referral-only paths) never auto-assign or scoreboard.
 */
export function isActiveSalesOperator(
  actor: StaffActor | null | undefined,
): actor is StaffActor {
  if (!actor?.onboardingCompletedAt) return false;
  if (!isActiveInboundSalesStaffRole(actor.staffRole)) return false;
  return actorHasStaffCapability(actor, "staff.sales.manage");
}