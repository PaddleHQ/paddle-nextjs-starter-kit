import type { Price } from "@paddle/paddle-node-sdk";
import { type Tier, intervals } from "@/lib/catalog";

export type PaddlePrice = Pick<Price, "id" | "status" | "billingCycle">;

/** Why each catalog price can't be sold, given the prices Paddle returned for those IDs. */
export function priceProblems(catalogTiers: Tier[], found: PaddlePrice[], environment: "sandbox" | "production"): string[] {
  const byId = new Map(found.map((price) => [price.id, price]));
  const other = environment === "sandbox" ? "production" : "sandbox";
  const problems: string[] = [];
  for (const tier of catalogTiers) {
    for (const interval of intervals) {
      const id = tier.prices[interval];
      const label = `${tier.name} ${interval}ly (${id})`;
      const price = byId.get(id);
      if (!price) problems.push(`${label} isn't in your Paddle ${environment} account. Is it from ${other}, or another account?`);
      else if (price.status !== "active") problems.push(`${label} is archived in Paddle.`);
      else if (!price.billingCycle) problems.push(`${label} is a one-time price. It needs to be recurring.`);
      else if (price.billingCycle.interval !== interval || price.billingCycle.frequency !== 1) {
        const { frequency, interval: billed } = price.billingCycle;
        problems.push(`${label} bills every ${frequency === 1 ? billed : `${frequency} ${billed}s`}, not every ${interval}.`);
      }
    }
  }
  return problems;
}
