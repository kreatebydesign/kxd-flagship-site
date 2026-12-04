/**
 * Local / isolated dev — upsert Primal Motorsports strategic master agreement v3 draft.
 * Does not send invitations, modify Stripe, or enable client portal review by default.
 *
 *   KXD_SERVER_ONLY_SHIM=1 npx tsx --import ./scripts/shims/register-server-only.mjs scripts/seed-primal-strategic-agreement-draft.ts
 */

import { upsertPrimalStrategicAgreementDraft } from "../lib/strategic-master-agreement/seed-service.ts";

async function main() {
  const result = await upsertPrimalStrategicAgreementDraft();
  console.log("\nPrimal strategic agreement draft — seed complete\n");
  console.log(`  Client ID:    ${result.clientId}`);
  console.log(`  Contract ID:  ${result.contractId}`);
  console.log(`  Created:      ${result.created}`);
  console.log(`  Version:      ${result.agreementVersion}`);
  console.log(`  Doc hash:     ${result.documentHash}`);
  console.log(`  Review URL:   http://localhost:3000${result.reviewPath}`);
  console.log(`  Workspace:    http://localhost:3000${result.adminAgreementPath}`);
  console.log("\nPortal review remains disabled until portalReviewEnabled is set intentionally.\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});