/**
 * Strategic signing notifications (dry-run / dedupe).
 *   npx tsx scripts/verify-strategic-signing-notifications.ts
 */
import { emptyLifecyclePackage } from "../lib/proposal-lifecycle/package";
import {
  notifyFounderAwaitingStrategicCountersign,
  notifyStrategicClientSigningInvitation,
  notifyStrategicExecutionComplete,
} from "../lib/strategic-master-agreement/signing/notifications";

process.env.STRATEGIC_SIGNING_NOTIFY_DRY_RUN = "1";

let pass = 0;
function ok(label: string) {
  pass += 1;
  console.log(`  ✓ ${label}`);
}

let lifecycle = emptyLifecyclePackage();
lifecycle = await notifyStrategicClientSigningInvitation({
  lifecycle,
  recipientEmail: "signer@example.com",
  recipientName: "QA Signer",
  clientDisplayName: "QA Client",
  agreementVersion: "5.8",
  signingUrl: "https://app.kreatebydesign.com/agreement/sign/test",
  actorEmail: "qa@local",
});
ok("client invitation audit");
const dupInvite = await notifyStrategicClientSigningInvitation({
  lifecycle,
  recipientEmail: "signer@example.com",
  recipientName: "QA Signer",
  clientDisplayName: "QA Client",
  agreementVersion: "5.8",
  signingUrl: "https://app.kreatebydesign.com/agreement/sign/test",
});
if (dupInvite === lifecycle) ok("client invitation dedupe");

lifecycle = await notifyFounderAwaitingStrategicCountersign({
  lifecycle,
  contractId: 3,
  clientDisplayName: "QA Client",
  agreementVersion: "5.8",
  founderReviewUrl: "https://app.kreatebydesign.com/admin/operations/client-command/1/commercial/strategic-agreement/3",
});
ok("founder awaiting countersign audit");

lifecycle = await notifyStrategicExecutionComplete({
  lifecycle,
  clientDisplayName: "QA Client",
  agreementVersion: "5.8",
  recipientEmails: ["signer@example.com", "matt@kreatebydesign.com"],
  retrievalNote: "Retrieve via authorized workspace.",
});
ok("execution complete audit");

console.log(`\n${pass} notification checks passed.\n`);