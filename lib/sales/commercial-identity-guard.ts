import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";
import type { StaffActor } from "@/lib/staff/types";
import {
  classifyIdentityCollision,
  normalizeDomain,
  normalizeEmail,
} from "./identity";
import type { AnyDoc } from "./promote-helpers";
import {
  relUserId,
  staffMayAccessSalesLead,
  type SalesLeadDoc,
} from "@/lib/staff/sales/access";
import type { OutreachKind } from "./follow-up-policy";
import { evaluateProspectAcquisitionEligibility } from "./prospect-eligibility-guard";

const OPEN_WHERE = { status: { not_in: ["won", "lost"] as const } };

async function loadOpenLeadsForGuard(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload: any,
  limit = 200,
): Promise<AnyDoc[]> {
  const found = await payload.find({
    collection: "sales-leads",
    where: OPEN_WHERE,
    limit,
    depth: 0,
    overrideAccess: true,
  });
  return found.docs as AnyDoc[];
}

export async function evaluateStaffProspectIdentity(params: {
  actor: StaffActor;
  email?: string | null;
  website?: string | null;
  companyName?: string | null;
  allowDuplicateCompany?: boolean;
  excludeLeadId?: number;
}): Promise<
  | { ok: true }
  | { ok: false; status: number; error: string; existingId?: number }
> {
  const acquisition = await evaluateProspectAcquisitionEligibility(
    {
      companyName: params.companyName,
      email: params.email,
      website: params.website,
    },
    "staff_create",
  );
  if (!acquisition.allowed) {
    return {
      ok: false,
      status: acquisition.status,
      error: acquisition.error,
    };
  }

  const payload = await getPayload({ config });
  const email = normalizeEmail(params.email);
  const domain = normalizeDomain(params.website);

  if (email) {
    const byEmail = await payload.find({
      collection: "sales-leads",
      limit: 1,
      where: {
        and: [{ email: { equals: email } }, OPEN_WHERE],
      },
      depth: 0,
      overrideAccess: true,
    });
    const existing = byEmail.docs[0] as SalesLeadDoc | undefined;
    if (existing && existing.id !== params.excludeLeadId) {
      if (staffMayAccessSalesLead(params.actor, existing)) {
        return { ok: false, status: 409, error: "reuse", existingId: Number(existing.id) };
      }
      return {
        ok: false,
        status: 409,
        error:
          "An open prospect with this email already exists under another owner. Ask Matt if this should be assigned to you.",
        existingId: Number(existing.id),
      };
    }
  }

  if (domain) {
    const openLeads = await loadOpenLeadsForGuard(payload, 500);
    const collision = classifyIdentityCollision({
      email: email ?? undefined,
      website: params.website,
      company: params.companyName,
      openLeads: openLeads.filter((row) => Number(row.id) !== params.excludeLeadId),
    });
    if (collision.kind === "exact") {
      const lead = collision.salesLead as SalesLeadDoc;
      if (staffMayAccessSalesLead(params.actor, lead)) {
        return { ok: false, status: 409, error: "reuse", existingId: Number(lead.id) };
      }
      return {
        ok: false,
        status: 409,
        error:
          "An open prospect for this organization domain already exists. Duplicate outreach is blocked until Matt reconciles ownership.",
        existingId: Number(lead.id),
      };
    }
    if (collision.kind === "ambiguous") {
      return {
        ok: false,
        status: 409,
        error:
          "This organization may match an existing opportunity. Ask Matt before creating another prospect.",
      };
    }
  }

  const company = String(params.companyName ?? "").trim();
  if (company && params.allowDuplicateCompany !== true) {
    const byCompany = await payload.find({
      collection: "sales-leads",
      limit: 1,
      where: {
        and: [{ companyName: { equals: company } }, OPEN_WHERE],
      },
      depth: 0,
      overrideAccess: true,
    });
    const companyHit = byCompany.docs[0] as SalesLeadDoc | undefined;
    if (companyHit && companyHit.id !== params.excludeLeadId) {
      if (staffMayAccessSalesLead(params.actor, companyHit)) {
        return { ok: false, status: 409, error: "reuse", existingId: Number(companyHit.id) };
      }
      return {
        ok: false,
        status: 409,
        error: "An open prospect with this organization name already exists.",
        existingId: Number(companyHit.id),
      };
    }
  }

  return { ok: true };
}

const OUTREACH_LOCK_KINDS = new Set<OutreachKind>(["email", "call", "meeting", "follow-up"]);

export async function assertStaffOutreachIdentityLock(
  actor: StaffActor,
  lead: SalesLeadDoc,
  kind: OutreachKind,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!OUTREACH_LOCK_KINDS.has(kind)) return { ok: true };

  const domain = normalizeDomain(lead.website || lead.opportunityUrl);
  const email = normalizeEmail(lead.email);
  if (!domain && !email) return { ok: true };

  const payload = await getPayload({ config });
  const openLeads = await loadOpenLeadsForGuard(payload, 500);
  const selfId = Number(lead.id);

  for (const other of openLeads) {
    if (Number(other.id) === selfId) continue;
    const otherEmail = normalizeEmail(other.email);
    const otherDomain = normalizeDomain(other.website || other.opportunityUrl);

    const sameEmail = email && otherEmail && email === otherEmail;
    const sameDomain = domain && otherDomain && domain === otherDomain;
    if (!sameEmail && !sameDomain) continue;

    if (staffMayAccessSalesLead(actor, other as SalesLeadDoc)) continue;

    const ownerId = relUserId(other.assignedStaffUser) ?? relUserId(other.sourcedByStaffUser);
    return {
      ok: false,
      error:
        ownerId != null
          ? "Another teammate owns the matching open opportunity. Coordinate with Matt before outreach."
          : "A matching open opportunity exists under operator control. Outreach is paused until Matt assigns ownership.",
    };
  }

  return { ok: true };
}