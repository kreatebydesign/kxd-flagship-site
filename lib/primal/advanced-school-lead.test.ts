import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { ClientInquiryRecord } from "@/lib/managed-client-leads/types";
import {
  isPrimalAdvancedSchoolApplicationLead,
  PRIMAL_ADVANCED_SCHOOL_APPLICATION_CAMPAIGN,
  resolvePrimalAdvancedSchoolReviewHref,
} from "./advanced-school-lead";

function baseInquiry(
  patch: Partial<ClientInquiryRecord> = {},
): ClientInquiryRecord {
  return {
    id: "1",
    inquiryKey: "inq_test",
    clientId: "1",
    clientKey: "primal-motorsports",
    channel: "form",
    receivedAt: "2026-11-28T00:00:00.000Z",
    contactName: "Test",
    contactEmail: "test@example.com",
    contactPhone: null,
    messageSummary: null,
    campaign: PRIMAL_ADVANCED_SCHOOL_APPLICATION_CAMPAIGN,
    registrationId: null,
    programInterest: null,
    utmCampaign: null,
    ...patch,
  } as ClientInquiryRecord;
}

describe("primal advanced school lead", () => {
  it("detects campaign-based applications", () => {
    assert.equal(isPrimalAdvancedSchoolApplicationLead(baseInquiry()), true);
    assert.equal(
      isPrimalAdvancedSchoolApplicationLead(
        baseInquiry({ clientKey: "other-client", campaign: PRIMAL_ADVANCED_SCHOOL_APPLICATION_CAMPAIGN }),
      ),
      false,
    );
  });

  it("builds detail deep link when registration id is present", () => {
    const href = resolvePrimalAdvancedSchoolReviewHref(
      baseInquiry({ registrationId: "advapp_demo_qa01" }),
    );
    assert.ok(href.includes("advapp_demo_qa01"));
  });

  it("falls back to operations list without linked id", () => {
    const href = resolvePrimalAdvancedSchoolReviewHref(baseInquiry());
    assert.match(href, /school-applications/);
    assert.doesNotMatch(href, /advapp_/);
  });
});