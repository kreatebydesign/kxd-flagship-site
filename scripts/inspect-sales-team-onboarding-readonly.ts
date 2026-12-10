/**
 * Read-only onboarding inspection for inbound sales staff (production).
 *
 * Usage (founder-authorized):
 *   KXD_CONFIRM_PRODUCTION_READ=1 DATABASE_URI=… npx tsx scripts/inspect-sales-team-onboarding-readonly.ts
 *
 * Optional hints (comma-separated email fragments):
 *   KXD_SALES_ONBOARDING_EMAIL_HINTS=tyler,cathy,teresa,loveday,lunger,rethwill
 *
 * Does not mutate records. Does not print secrets.
 */
import { getPayload } from "payload";
import config from "@payload-config";
import {
  evaluateSalesOperationalReadiness,
  staffRoleRequiresSalesOperationalGate,
} from "../lib/staff/onboarding/sales-operational-gate.ts";
import { staffActorFromUser } from "../lib/staff/actor.ts";
import { ACTIVE_INBOUND_SALES_STAFF_ROLES } from "../lib/sales/active-sales-operators.ts";

const DEFAULT_HINTS = ["rethwill", "tyler", "lunger", "cathy", "loveday", "teresa"];

function emailHints(): string[] {
  const raw = process.env.KXD_SALES_ONBOARDING_EMAIL_HINTS?.trim();
  if (!raw) return DEFAULT_HINTS;
  return raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

async function main(): Promise<void> {
  if (process.env.KXD_CONFIRM_PRODUCTION_READ?.trim() !== "1") {
    console.error("Refusing production read without KXD_CONFIRM_PRODUCTION_READ=1.");
    process.exit(2);
  }

  const payload = await getPayload({ config });
  const seen = new Set<number>();
  const hints = emailHints();

  console.log("\nSales team onboarding inspection (read-only)\n");
  console.log("Inbound sales roles:", ACTIVE_INBOUND_SALES_STAFF_ROLES.join(", "));
  console.log("Email hints:", hints.join(", "));

  for (const hint of hints) {
    const users = await payload.find({
      collection: "users",
      where: { email: { contains: hint } },
      limit: 10,
      depth: 0,
      overrideAccess: true,
    });

    for (const user of users.docs) {
      const userId = Number(user.id);
      if (seen.has(userId)) continue;
      seen.add(userId);

      const email = String(user.email ?? "");
      const staffRole = String((user as { staffRole?: string }).staffRole ?? "none");
      const role = String((user as { role?: string }).role ?? "");
      const displayName = String((user as { displayName?: string }).displayName ?? "");
      const onboardingAt = (user as { staffOnboardingCompletedAt?: string }).staffOnboardingCompletedAt ?? null;

      console.log("\n--- User ---");
      const actor = staffActorFromUser(user);
      console.log({
        id: userId,
        displayName,
        email,
        role,
        staffRole,
        staffOnboardingCompletedAt: onboardingAt,
        requiresSalesGate: actor ? staffRoleRequiresSalesOperationalGate(actor.staffRole) : false,
      });

      if (actor && staffRoleRequiresSalesOperationalGate(actor.staffRole)) {
        const readiness = await evaluateSalesOperationalReadiness(actor);
        console.log("salesOperationalReadiness:", {
          ready: readiness.ready,
          missing: readiness.missingLabels,
        });
      }

      const docs = await payload.find({
        collection: "staff-documents",
        where: { staffUser: { equals: userId } },
        limit: 50,
        depth: 0,
        overrideAccess: true,
      });

      console.log("staffDocuments:", docs.totalDocs);
      for (const doc of docs.docs) {
        const d = doc as unknown as {
          id: number;
          title?: string;
          status?: string;
          kind?: string;
          signingMode?: string;
          staffSignedAt?: string;
          operatorSignedAt?: string;
          templateVersion?: string | number;
        };
        console.log({
          id: d.id,
          kind: d.kind,
          title: d.title,
          status: d.status,
          signingMode: d.signingMode,
          staffSignedAt: d.staffSignedAt ?? null,
          operatorSignedAt: d.operatorSignedAt ?? null,
          templateVersion: d.templateVersion ?? null,
        });
      }
    }
  }

  if (seen.size === 0) {
    console.log("\nNo users matched any email hint.");
    process.exit(1);
  }

  if (typeof payload.destroy === "function") {
    await payload.destroy();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});