// The rules for changing plan, kept in one place. Type-only catalog imports, so the dialog can use it in the browser.
import type { PlanChangeContext, ProrationBillingMode } from "@paddle/better-auth";
import type { SubscriptionDetails } from "@/lib/billing-mappers";
import { type Interval, type Tier, isPlaceholder } from "@/lib/catalog";
import { canChangePlan } from "@/lib/subscription-state";

/**
 * The kit's proration policy: how Paddle bills a plan change. See docs/plan-changes.md before changing it.
 * A trial has nothing to prorate, and `do_not_bill` is the only mode Paddle accepts for one.
 */
export function planChangeProration({
  subscription,
}: {
  subscription: Pick<PlanChangeContext["subscription"], "status">;
}): ProrationBillingMode {
  return subscription.status === "trialing" ? "do_not_bill" : "prorated_immediately";
}

/** What a plan change would bill, as the plugin's preview returns it. Amounts are minor-unit strings, tax included. */
export interface PlanChangePreview {
  currencyCode: string;
  immediate: { action: "charge" | "credit"; amount: string } | null;
  next: { amount: string; billedAt: string | null } | null;
}

export interface PlanChangeRequest {
  subscriptionId: string;
  tierId: string;
  interval: Interval;
}

export const PLAN_CHANGE_UNAVAILABLE = "Your plan can't be changed right now.";

/** Paddle error codes a plan change can expect, in words for the user. */
export const planChangeErrors: Record<string, string> = {
  subscription_payment_declined:
    "Your payment was declined, so your plan hasn't changed. Update your payment method and try again.",
  subscription_update_transaction_balance_less_than_charge_limit:
    "The amount due for this change is too small to charge. Try again after your next payment.",
  subscription_locked_renewal: "Your subscription is about to renew. Try again in an hour.",
  subscription_update_when_past_due: "Pay your overdue balance before changing plan.",
};

type CurrentSubscription = Pick<SubscriptionDetails, "id" | "status" | "scheduledChange" | "priceId">;

/**
 * Checks a requested change against the user's live subscription and turns it into the plugin's `plan` and `annual`.
 * Server actions call this before previewing or updating, so the dialog hiding an option is never the only guard.
 */
export function resolvePlanChange(
  current: CurrentSubscription | null,
  request: PlanChangeRequest,
  tiers: Tier[],
): { ok: true; plan: string; annual: boolean } | { ok: false; error: string } {
  if (!current || current.id !== request.subscriptionId) return { ok: false, error: "We couldn't find that subscription" };
  if (!canChangePlan(current)) return { ok: false, error: PLAN_CHANGE_UNAVAILABLE };
  const tier = tiers.find((candidate) => candidate.id === request.tierId);
  // A tier still on a placeholder in src/catalog.ts has no Paddle price to move to.
  if (!tier || isPlaceholder(tier.prices[request.interval])) return { ok: false, error: "We couldn't find that plan" };
  if (tier.prices[request.interval] === current.priceId) return { ok: false, error: "You're already on this plan." };
  return { ok: true, plan: tier.id, annual: request.interval === "year" };
}
