import type { SubscriptionRow } from "@paddle/better-auth";
import type { Interval, Tier } from "@/lib/catalog";

// past_due keeps access during dunning, matching the plugin's `revokePastDue: false` default.
export const ACCESS_STATUSES = ["active", "trialing", "past_due"] as const;
export type AccessStatus = (typeof ACCESS_STATUSES)[number];

// `interval` is null when there's no plan, or its price isn't one of the plan's catalog prices.
export type Entitlements =
  | {
      hasAccess: true;
      plan: Tier;
      interval: Interval | null;
      status: AccessStatus;
      subscriptionId: string;
      features: string[];
    }
  | {
      hasAccess: false;
      plan: Tier | null;
      interval: Interval | null;
      status: string | null;
      subscriptionId: string | null;
      features: [];
    };

function isAccessStatus(status: string): status is AccessStatus {
  return (ACCESS_STATUSES as readonly string[]).includes(status);
}

export function pickSubscription<T extends Pick<SubscriptionRow, "status" | "createdAt">>(rows: T[]): T | null {
  const newestFirst = [...rows].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  return newestFirst.find((row) => row.status !== "canceled") ?? newestFirst[0] ?? null;
}

export function resolveEntitlements(
  row: Pick<SubscriptionRow, "plan" | "priceId" | "status" | "paddleSubscriptionId"> | null,
  tiers: Tier[],
): Entitlements {
  if (!row) return { hasAccess: false, plan: null, interval: null, status: null, subscriptionId: null, features: [] };

  const plan = tiers.find((tier) => tier.id === row.plan) ?? null;
  const subscribed = { plan, interval: intervalOf(plan, row.priceId), subscriptionId: row.paddleSubscriptionId };
  if (plan && isAccessStatus(row.status)) {
    return { ...subscribed, plan, hasAccess: true, status: row.status, features: plan.features };
  }
  return { ...subscribed, hasAccess: false, status: row.status, features: [] };
}

function intervalOf(plan: Tier | null, priceId: string | null | undefined): Interval | null {
  if (!plan || !priceId) return null;
  if (priceId === plan.prices.month) return "month";
  return priceId === plan.prices.year ? "year" : null;
}
