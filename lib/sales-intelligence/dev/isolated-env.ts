import {
  assertSafeWriteTarget,
  formatDbTarget,
  resolveDbTarget,
} from "../../../scripts/lib/payload-db-target";

const VERIFY_DOMAIN = "kxd-sales-intelligence-verify.local";

export function assertSalesIntelligenceIsolatedDatabase(): void {
  if (process.env.KXD_SALES_DEV_ISOLATED !== "1") {
    throw new Error(
      "Refusing sales intelligence dev write without KXD_SALES_DEV_ISOLATED=1.",
    );
  }
  const target = resolveDbTarget();
  assertSafeWriteTarget(target, "local");
  if (target.kind === "remote-postgres") {
    throw new Error(`Refusing remote database: ${formatDbTarget(target)}`);
  }
}

export function salesIntelligenceVerifyEmail(role: string): string {
  return `sales-dev+${role}@${VERIFY_DOMAIN}`;
}

export { VERIFY_DOMAIN as SALES_INTELLIGENCE_VERIFY_EMAIL_DOMAIN };