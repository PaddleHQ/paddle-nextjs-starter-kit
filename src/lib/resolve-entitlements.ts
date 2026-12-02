// Pure and type-only imports so `node --test` can load it without the app's path aliases.
import type { SubscriptionRow } from "@paddle/better-auth";
import type { Tier } from "@/lib/catalog";

// past_due keeps access during dunning, matching the plugin's `revokePastDue: false` default.
export const ACCESS_STATUSES = ["active", "trialing", "past_due"] as const;
export type AccessStatus = (typeof ACCESS_STATUSES)[number];

export type Entitlements =
  | { hasAccess: true; plan: Tier; status: AccessStatus; subscriptionId: string; features: string[] }
  | { hasAccess: false; plan: Tier | null; status: string | null; subscriptionId: string | null; features: [] };

function isAccessStatus(status: string): status is AccessStatus {
  return (ACCESS_STATUSES as readonly string[]).includes(status);
}

export function pickSubscription<T extends Pick<SubscriptionRow, "status" | "createdAt">>(rows: T[]): T | null {
  const newestFirst = [...rows].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  return newestFirst.find((row) => row.status !== "canceled") ?? newestFirst[0] ?? null;
}

export function resolveEntitlements(
  row: Pick<SubscriptionRow, "plan" | "status" | "paddleSubscriptionId"> | null,
  tiers: Tier[],
): Entitlements {
  if (!row) return { hasAccess: false, plan: null, status: null, subscriptionId: null, features: [] };

  const plan = tiers.find((tier) => tier.id === row.plan) ?? null;
  if (plan && isAccessStatus(row.status)) {
    return {
      hasAccess: true,
      plan,
      status: row.status,
      subscriptionId: row.paddleSubscriptionId,
      features: plan.features,
    };
  }
  return { hasAccess: false, plan, status: row.status, subscriptionId: row.paddleSubscriptionId, features: [] };
}
