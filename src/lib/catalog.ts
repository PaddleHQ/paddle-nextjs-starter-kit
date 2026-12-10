import type { PaddlePlan } from "@paddle/better-auth";
import { tiers as catalogTiers } from "@/catalog";

export const intervals = ["month", "year"] as const;
export type Interval = (typeof intervals)[number];

export interface Tier {
  /** Saved on each subscription as its plan, so changing it cuts off people already subscribed. */
  id: string;
  name: string;
  description: string;
  features: string[];
  /** Highlighted as "Most popular" on the pricing page. */
  featured: boolean;
  /** Recurring Paddle prices from the same environment as NEXT_PUBLIC_PADDLE_ENV. */
  prices: Record<Interval, `pri_${string}`>;
}

export const PLACEHOLDER_PRICE_ID = "pri_REPLACE_ME";

/** Problems Paddle wouldn't report clearly, or would only report once a customer reached checkout. */
export function catalogProblems(tiers: Tier[]): string[] {
  if (tiers.length === 0) return ["Add at least one tier."];
  const problems: string[] = [];
  const tierIds = new Set<string>();
  const priceIds = new Set<string>();
  for (const tier of tiers) {
    if (tierIds.has(tier.id)) problems.push(`Tier id "${tier.id}" is used twice.`);
    tierIds.add(tier.id);
    for (const interval of intervals) {
      const priceId: string = tier.prices[interval];
      const label = `${tier.name} ${interval}ly`;
      if (priceId === PLACEHOLDER_PRICE_ID) problems.push(`${label} still has the placeholder price ID.`);
      else if (!priceId.startsWith("pri_")) problems.push(`${label} is "${priceId}", which isn't a price ID (pri_…).`);
      else if (priceIds.has(priceId)) problems.push(`${label} reuses ${priceId}. Each tier and interval needs its own price.`);
      priceIds.add(priceId);
    }
  }
  return problems;
}

function loadTiers(): Tier[] {
  const problems = catalogProblems(catalogTiers);
  if (problems.length > 0) {
    throw new Error(
      `src/catalog.ts needs your Paddle price IDs. See docs/pricing-and-checkout.md.\n${problems.map((p) => `- ${p}`).join("\n")}`,
    );
  }
  return catalogTiers;
}

export const tiers = loadTiers();

/** The same tiers in the shape the Paddle Better Auth plugin expects. */
export const plans: PaddlePlan[] = tiers.map((tier) => ({
  name: tier.id,
  priceId: tier.prices.month,
  annualPriceId: tier.prices.year,
}));

/** The only way to turn a price ID from a request into a plan, so checkout can't be opened for anything else. */
export function findCatalogPrice(priceId: string): { tier: Tier; interval: Interval } | null {
  for (const tier of tiers) {
    for (const interval of intervals) {
      if (tier.prices[interval] === priceId) return { tier, interval };
    }
  }
  return null;
}
