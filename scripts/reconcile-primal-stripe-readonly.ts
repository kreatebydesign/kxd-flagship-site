/**
 * Read-only Primal Stripe reconciliation helper.
 * Uses STRIPE_SECRET_KEY when present; otherwise reports blocker.
 */
import { PRIMAL_STRIPE_RECONCILIATION } from "../lib/strategic-master-agreement/primal-v5/stripe-reconciliation";

const TARGETS = [
  { number: "PRIMAL-0024", id: "in_1UfiTjH7v7C2pv8kPp1njRAa" },
  { number: "JMENWKFQ-0021", id: null as string | null },
  { number: "PRIMAL-0022", id: null as string | null },
  { number: "second-installment-draft", id: "in_1UitzyH7v7C2pv8kx5wFVxTo" },
];

async function main() {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  console.log("Primal Stripe read-only reconciliation\n");
  console.log("Package record summary:");
  for (const row of PRIMAL_STRIPE_RECONCILIATION) {
    console.log(`  • ${row.reference}: $${row.amountUsd} — ${row.claimedStatus}`);
  }
  console.log("");

  if (!key) {
    console.log("BLOCKER: STRIPE_SECRET_KEY not set in environment.");
    console.log("Reconciliation is NOT complete. Use Stripe Dashboard or set key locally for read-only API verify.");
    process.exit(0);
  }

  const Stripe = (await import("stripe")).default;
  const stripe = new Stripe(key);

  for (const t of TARGETS) {
    try {
      if (t.id) {
        const inv = await stripe.invoices.retrieve(t.id);
        console.log(
          `LIVE ${t.number} (${t.id}): status=${inv.status} amount_due=${inv.amount_due} amount_paid=${inv.amount_paid} number=${inv.number ?? "n/a"}`,
        );
      } else {
        const listed = await stripe.invoices.search({
          query: `number:'${t.number}'`,
          limit: 3,
        });
        if (!listed.data.length) {
          console.log(`LIVE ${t.number}: no invoice found by number search`);
        } else {
          for (const inv of listed.data) {
            console.log(
              `LIVE ${t.number} (${inv.id}): status=${inv.status} amount_due=${inv.amount_due} amount_paid=${inv.amount_paid}`,
            );
          }
        }
      }
    } catch (err) {
      console.log(`LIVE ${t.number}: error — ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});