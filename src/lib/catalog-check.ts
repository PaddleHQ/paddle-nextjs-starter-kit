import "server-only";
import type { Price } from "@paddle/paddle-node-sdk";
import { env } from "@/env";
import { intervals, tiers } from "@/lib/catalog";
import { priceProblems } from "@/lib/catalog-prices";
import { paddleSdk } from "@/lib/paddle";

/**
 * Development only. A wrong price ID otherwise shows up as "Price unavailable" on the pricing page with no reason,
 * so this names the ID and what's wrong with it in the terminal.
 */
export async function checkCatalogPrices(): Promise<void> {
  const ids = tiers.flatMap((tier) => intervals.map((interval) => tier.prices[interval]));
  try {
    const collection = paddleSdk.prices.list({ id: ids, status: ["active", "archived"], perPage: 200 });
    const found: Price[] = [];
    do found.push(...(await collection.next()));
    while (collection.hasMore);
    const problems = priceProblems(tiers, found, env.NEXT_PUBLIC_PADDLE_ENV);
    if (problems.length > 0) {
      console.error(`Some prices in src/catalog.ts won't work:\n${problems.map((p) => `- ${p}`).join("\n")}`);
    }
  } catch (error) {
    console.warn("Couldn't check the prices in src/catalog.ts against Paddle.", error);
  }
}
