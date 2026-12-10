import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";
import {
  collectWebsiteHostnames,
  normalizeWebsiteHostname,
} from "@/lib/client-launch/match-website-host";
import { slugifyBusinessName } from "@/lib/client-launch/slug";
import {
  BUILTIN_PROSPECT_SUPPRESSIONS,
  type BuiltinProspectSuppression,
} from "./prospect-suppression-defaults";
import { normalizeCompany, normalizeDomain, normalizeEmail } from "./identity";

export type ProspectAcquisitionChannel =
  | "staff_create"
  | "inbound_promote"
  | "research_promote"
  | "radar_intake"
  | "discovery_materialize"
  | "payload_admin"
  | "inbound_assignment";

export type ProspectEligibilityBlockCode =
  | "suppressed_identity"
  | "existing_client"
  | "archived_client";

export type ProspectEligibilityResult =
  | { allowed: true }
  | {
      allowed: false;
      status: number;
      code: ProspectEligibilityBlockCode;
      error: string;
      clientId?: number;
      suppressionLabel?: string;
    };

export type ProspectIdentityInput = {
  companyName?: string | null;
  email?: string | null;
  website?: string | null;
  opportunityUrl?: string | null;
  phone?: string | null;
  extraCompanyAliases?: string[];
};

const CLIENT_BLOCK_STATUSES = new Set(["active", "paused", "prospect"]);

function tokenizeCompany(value: string | null | undefined): string | null {
  return normalizeCompany(value);
}

function matchesToken(haystack: string | null, needles: string[]): boolean {
  if (!haystack || needles.length === 0) return false;
  return needles.some((needle) => {
    const n = tokenizeCompany(needle);
    if (!n) return false;
    return haystack === n;
  });
}

function collectDomains(input: ProspectIdentityInput): string[] {
  const hosts = collectWebsiteHostnames([
    input.website,
    input.opportunityUrl,
    input.email?.includes("@") ? `https://${input.email.split("@")[1]}` : null,
  ]);
  const normalized = hosts
    .map((h) => normalizeDomain(h) ?? normalizeWebsiteHostname(h))
    .filter(Boolean) as string[];
  return [...new Set(normalized)];
}

function matchesBuiltin(
  input: ProspectIdentityInput,
  row: BuiltinProspectSuppression,
): boolean {
  const company = tokenizeCompany(input.companyName);
  const slug = slugifyBusinessName(String(input.companyName ?? ""));
  const email = normalizeEmail(input.email);
  const domains = collectDomains(input);

  if (slug && row.slugs.some((builtinSlug) => builtinSlug === slug)) return true;
  if (company && matchesToken(company, row.companyTokens)) return true;
  if (input.extraCompanyAliases?.some((alias) => matchesToken(company, [alias]))) {
    return true;
  }

  for (const domain of domains) {
    if (row.domains.some((d) => normalizeDomain(d) === domain)) return true;
  }
  if (email && row.emails.some((e) => normalizeEmail(e) === email)) return true;
  return false;
}

type SuppressionRow = {
  label: string;
  reason: string;
  companyNames?: Array<{ value?: string } | string>;
  domains?: Array<{ value?: string } | string>;
  emails?: Array<{ value?: string } | string>;
};

function arrayValues(rows: SuppressionRow["companyNames"]): string[] {
  if (!rows) return [];
  return rows
    .map((row) => (typeof row === "string" ? row : String(row.value ?? "")))
    .map((v) => v.trim())
    .filter(Boolean);
}

function matchesPayloadSuppression(
  input: ProspectIdentityInput,
  row: SuppressionRow,
): boolean {
  const company = tokenizeCompany(input.companyName);
  const email = normalizeEmail(input.email);
  const domains = collectDomains(input);
  const companies = arrayValues(row.companyNames);
  const suppressedDomains = arrayValues(row.domains)
    .map((d) => normalizeDomain(d) ?? d.toLowerCase())
    .filter(Boolean);
  const emails = arrayValues(row.emails).map((e) => normalizeEmail(e)).filter(Boolean);

  if (company && matchesToken(company, companies)) return true;
  if (email && emails.includes(email)) return true;
  for (const domain of domains) {
    if (suppressedDomains.includes(domain)) return true;
  }
  return false;
}

async function findMatchingClient(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload: any,
  input: ProspectIdentityInput,
): Promise<{ id: number; name: string; status: string } | null> {
  const companyName = String(input.companyName ?? "").trim();
  const email = normalizeEmail(input.email);
  const domains = collectDomains(input);

  if (companyName) {
    const slug = slugifyBusinessName(companyName);
    const bySlug = await payload.find({
      collection: "clients",
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    if (bySlug.docs[0]) {
      const doc = bySlug.docs[0] as { id: number; name?: string; status?: string };
      return {
        id: Number(doc.id),
        name: String(doc.name ?? companyName),
        status: String(doc.status ?? "active"),
      };
    }

    const byName = await payload.find({
      collection: "clients",
      where: { name: { equals: companyName } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    if (byName.docs[0]) {
      const doc = byName.docs[0] as { id: number; name?: string; status?: string };
      return {
        id: Number(doc.id),
        name: String(doc.name ?? companyName),
        status: String(doc.status ?? "active"),
      };
    }
  }

  for (const host of domains) {
    const byWebsite = await payload.find({
      collection: "clients",
      where: { companyWebsite: { contains: host } },
      limit: 20,
      depth: 0,
      overrideAccess: true,
    });
    for (const doc of byWebsite.docs) {
      if (normalizeWebsiteHostname(String(doc.companyWebsite ?? "")) === host) {
        return {
          id: Number(doc.id),
          name: String(doc.name ?? (companyName || host)),
          status: String(doc.status ?? "active"),
        };
      }
    }

    const infra = await payload.find({
      collection: "client-infrastructure",
      where: {
        or: [
          { primaryDomain: { contains: host } },
          { productionUrl: { contains: host } },
        ],
      },
      limit: 20,
      depth: 0,
      overrideAccess: true,
    });
    for (const row of infra.docs) {
      const clientId =
        typeof row.client === "object" && row.client
          ? Number((row.client as { id: number }).id)
          : Number(row.client);
      if (!clientId) continue;
      const client = await payload.findByID({
        collection: "clients",
        id: clientId,
        depth: 0,
        overrideAccess: true,
      });
      if (client) {
        return {
          id: clientId,
          name: String(client.name ?? (companyName || host)),
          status: String(client.status ?? "active"),
        };
      }
    }
  }

  if (email) {
    const contacts = await payload.find({
      collection: "client-contacts",
      where: { email: { equals: email } },
      limit: 1,
      depth: 1,
      overrideAccess: true,
    });
    const contact = contacts.docs[0] as {
      client?: { id: number; name?: string; status?: string } | number;
    };
    if (contact?.client) {
      if (typeof contact.client === "object") {
        return {
          id: Number(contact.client.id),
          name: String(contact.client.name ?? (companyName || email)),
          status: String(contact.client.status ?? "active"),
        };
      }
      const client = await payload.findByID({
        collection: "clients",
        id: Number(contact.client),
        depth: 0,
        overrideAccess: true,
      });
      if (client) {
        return {
          id: Number(client.id),
          name: String(client.name ?? (companyName || email)),
          status: String(client.status ?? "active"),
        };
      }
    }
  }

  return null;
}

export async function evaluateProspectAcquisitionEligibility(
  input: ProspectIdentityInput,
  _channel?: ProspectAcquisitionChannel,
): Promise<ProspectEligibilityResult> {
  const payload = await getPayload({ config });

  for (const builtin of BUILTIN_PROSPECT_SUPPRESSIONS) {
    if (matchesBuiltin(input, builtin)) {
      return {
        allowed: false,
        status: 409,
        code: "suppressed_identity",
        suppressionLabel: builtin.label,
        error: `${builtin.label} is excluded from new-client prospecting. ${builtin.reason}`,
      };
    }
  }

  const suppressions = await payload.find({
    collection: "sales-prospect-suppressions",
    where: { status: { equals: "active" } },
    limit: 200,
    depth: 0,
    overrideAccess: true,
  });

  for (const doc of suppressions.docs) {
    const row = doc as unknown as SuppressionRow;
    if (matchesPayloadSuppression(input, row)) {
      return {
        allowed: false,
        status: 409,
        code: "suppressed_identity",
        suppressionLabel: row.label,
        error: `${row.label} is excluded from new-client prospecting. ${row.reason}`,
      };
    }
  }

  const client = await findMatchingClient(payload, input);
  if (client) {
    if (client.status === "archived") {
      return {
        allowed: false,
        status: 409,
        code: "archived_client",
        clientId: client.id,
        error: `${client.name} is an archived client account. New-client acquisition outreach is blocked.`,
      };
    }
    if (CLIENT_BLOCK_STATUSES.has(client.status)) {
      return {
        allowed: false,
        status: 409,
        code: "existing_client",
        clientId: client.id,
        error: `${client.name} is already a KXD client record. Use client growth workflows instead of new prospect creation.`,
      };
    }
  }

  return { allowed: true };
}

export function prospectEligibilityToThrownError(
  result: Extract<ProspectEligibilityResult, { allowed: false }>,
): Error {
  return new Error(result.error);
}