/**
 * Commercial workflow certification summary (isolated DB). Runs existing verifiers.
 */
import { spawnSync } from "node:child_process";

const steps: Array<{ name: string; cmd: string; args: string[] }> = [
  {
    name: "privacy (sales intelligence)",
    cmd: "npm",
    args: ["run", "verify:sales-intelligence-s1-privacy"],
  },
  {
    name: "financial privacy (staff sales)",
    cmd: "npm",
    args: ["run", "verify:staff-sales-financial-privacy"],
  },
  {
    name: "operational (cert sqlite)",
    cmd: "npm",
    args: ["run", "verify:sales-intelligence-s1-operational:cert"],
  },
  {
    name: "postgres readiness (dry)",
    cmd: "npm",
    args: ["run", "verify:sales-intelligence-postgres-readiness"],
  },
  {
    name: "sales stage B closure wiring",
    cmd: "npm",
    args: ["run", "verify:sales-stage-b-readiness"],
  },
  {
    name: "sales incentive draft integrity",
    cmd: "npm",
    args: ["run", "verify:sales-incentive-integrity"],
  },
  {
    name: "sales mobile workflow (static)",
    cmd: "npm",
    args: ["run", "verify:sales-mobile-workflow"],
  },
  {
    name: "prospect eligibility guard",
    cmd: "npm",
    args: ["run", "verify:prospect-eligibility-guard"],
  },
];

let failed = 0;
for (const step of steps) {
  const res = spawnSync(step.cmd, step.args, {
    stdio: "inherit",
    shell: true,
    cwd: process.cwd(),
  });
  if (res.status !== 0) {
    console.error(`FAIL ${step.name}`);
    failed += 1;
  } else {
    console.log(`PASS ${step.name}`);
  }
}

console.log("\nWorkflow map (engineered paths, isolated):");
console.log("  Radar manual intake → /admin/sales/discover");
console.log("  Prospect qualification → staff prospect detail + PATCH/outreach APIs");
console.log("  Follow-up → /admin/operations/staff/sales/follow-ups");
console.log("  Meeting book → /admin/operations/staff/sales/meetings (simulated default)");
console.log("  Founder prep → /admin/sales/meeting-prep/{leadId}");
console.log("  Proposal → existing /admin/sales/proposals (founder)");
console.log("  Won → existing client onboarding (no parallel path)");

if (failed) process.exit(1);
console.log("\nCommercial workflow E2E verifier chain passed.");