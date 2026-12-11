import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";
import { PRIMAL_CLIENT_SLUG } from "@/lib/ces/profile/primal";
import {
  listActivePortalMembershipsForUser,
  syncPortalUserLegacyClientAndPreference,
} from "./memberships";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDoc = Record<string, any>;

function resolvePrimalClientSlug(): string {
  return (
    process.env.KXD_PRIMAL_CLIENT_SLUG?.trim().toLowerCase() || PRIMAL_CLIENT_SLUG
  );
}

async function resolvePrimalClientId(): Promise<number | null> {
  const payload = await getPayload({ config });
  const slug = resolvePrimalClientSlug();
  const result = await payload.find({
    collection: "clients",
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const id = Number((result.docs[0] as AnyDoc | undefined)?.id);
  return Number.isFinite(id) ? id : null;
}

function legacyClientId(user: AnyDoc): number | null {
  const clientRaw = user.client;
  if (typeof clientRaw === "number" && Number.isFinite(clientRaw)) return clientRaw;
  if (typeof clientRaw === "object" && clientRaw !== null && "id" in clientRaw) {
    const id = Number((clientRaw as AnyDoc).id);
    return Number.isFinite(id) ? id : null;
  }
  return null;
}

/**
 * Map a Primal OS staff email to an active portal session for the Primal client workspace.
 * Fails closed when the user lacks Primal client authorization.
 */
export async function redeemPrimalPortalExchangeForEmail(
  email: string,
): Promise<{ portalUserId: number } | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized.includes("@")) return null;

  const primalClientId = await resolvePrimalClientId();
  if (!primalClientId) return null;

  const payload = await getPayload({ config });
  const users = await payload.find({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    collection: "portal-users" as any,
    where: { email: { equals: normalized } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const user = users.docs[0] as AnyDoc | undefined;
  if (!user || user.active === false) return null;
  if (String(user.accessMode ?? "client") === "partner") return null;

  const portalUserId = Number(user.id);
  if (!Number.isFinite(portalUserId)) return null;

  const memberships = await listActivePortalMembershipsForUser(portalUserId, payload);
  const primalMembership = memberships.find(
    (m) =>
      m.clientId === primalClientId ||
      m.clientSlug?.toLowerCase() === resolvePrimalClientSlug(),
  );

  const legacyId = legacyClientId(user);
  const authorized =
    primalMembership != null ||
    (memberships.length === 0 && legacyId === primalClientId);

  if (!authorized) return null;

  const activeClientId = primalMembership?.clientId ?? primalClientId;
  await syncPortalUserLegacyClientAndPreference({
    portalUserId,
    clientId: activeClientId,
    payload,
  });

  return { portalUserId };
}