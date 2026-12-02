import "server-only";
import { eq } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/db";
import { subscription } from "@/db/schema";
import { tiers } from "@/lib/catalog";
import { type Entitlements, pickSubscription, resolveEntitlements } from "@/lib/resolve-entitlements";

export type { Entitlements } from "@/lib/resolve-entitlements";
export type SubscriptionRecord = typeof subscription.$inferSelect;

/** The user's current subscription row as last synced by Paddle webhooks, or null if they never subscribed. */
export const getUserSubscriptionRow = cache(async (userId: string): Promise<SubscriptionRecord | null> => {
  const rows = await db.select().from(subscription).where(eq(subscription.referenceId, userId));
  return pickSubscription(rows);
});

/**
 * What the user can access, from their webhook-synced subscription.
 * Pages and server actions use this to gate features; don't query the subscription table for access yourself.
 */
export const getEntitlements = cache(
  async (userId: string): Promise<Entitlements> => resolveEntitlements(await getUserSubscriptionRow(userId), tiers),
);
