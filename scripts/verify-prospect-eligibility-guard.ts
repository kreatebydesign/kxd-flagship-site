/**
 * Prospect eligibility + suppression guard (isolated DB).
 */
import { getPayload } from "payload";
import config from "../payload.config.ts";
import { assertSalesIntelligenceIsolatedDatabase } from "../lib/sales-intelligence/dev/isolated-env.ts";
import { evaluateProspectAcquisitionEligibility } from "../lib/sales/prospect-eligibility-guard.ts";
import { formatDbTarget, resolveDbTarget } from "./lib/payload-db-target.ts";

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

async function main(): Promise<void> {
  process.env.KXD_SALES_DEV_ISOLATED ??= "1";
  console.log(formatDbTarget(resolveDbTarget()));
  assertSalesIntelligenceIsolatedDatabase();

  const blocked = await evaluateProspectAcquisitionEligibility({
    companyName: "On Track Performance",
  });
  assert(!blocked.allowed, "builtin OTP suppression should block");
  assert(
    blocked.allowed === false && blocked.code === "suppressed_identity",
    "expected suppressed_identity",
  );

  const otpCarts = await evaluateProspectAcquisitionEligibility({
    companyName: "OTP Carts",
  });
  assert(!otpCarts.allowed, "OTP Carts should be blocked");

  const payload = await getPayload({ config });
  const slug = `eligibility-guard-test-${Date.now()}`;
  const client = await payload.create({
    collection: "clients",
    data: {
      name: `Eligibility Guard Test ${Date.now()}`,
      slug,
      status: "active",
      companyWebsite: `https://${slug}.example.com`,
    },
    overrideAccess: true,
  });

  const existing = await evaluateProspectAcquisitionEligibility({
    companyName: String(client.name),
    website: String(client.companyWebsite),
  });
  assert(!existing.allowed, "active client should block acquisition");
  assert(
    existing.allowed === false && existing.code === "existing_client",
    "expected existing_client",
  );

  await payload.delete({ collection: "clients", id: client.id, overrideAccess: true });

  console.log("\nProspect eligibility guard verification passed.\n");
  if (typeof payload.destroy === "function") await payload.destroy();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});