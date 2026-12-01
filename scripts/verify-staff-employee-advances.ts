/**
 *   npm run verify:staff-employee-advances
 */
import assert from "node:assert/strict";
import { actorHasStaffCapability, resolveStaffCapabilities } from "../lib/staff/permissions.ts";
import type { StaffActor } from "../lib/staff/types.ts";
import { STAFF_ADVANCE_DISCLAIMER } from "../lib/staff-pay/advances/types.ts";

const founder: StaffActor = {
  userId: 1,
  email: "matt@kreatebydesign.com",
  displayName: "Matt",
  role: "admin",
  staffRole: "none",
  onboardingCompletedAt: "2026-01-01T00:00:00.000Z",
};

const tyler: StaffActor = {
  userId: 3,
  email: "tyler@kreatebydesign.com",
  displayName: "Tyler",
  role: "editor",
  staffRole: "business_development_specialist",
  onboardingCompletedAt: "2026-01-01T00:00:00.000Z",
};

assert.ok(actorHasStaffCapability(founder, "admin.payroll.review"));
assert.ok(!resolveStaffCapabilities(tyler).has("admin.payroll.review"));
assert.ok(STAFF_ADVANCE_DISCLAIMER.includes("does not deduct"));

console.log("verify-staff-employee-advances: OK");