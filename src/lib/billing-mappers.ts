// Turns Paddle SDK objects into plain props for components. Type-only imports, so client components can use it too.
import type { Interval, Subscription, SubscriptionStatus, TransactionPaymentAttempt } from "@paddle/paddle-node-sdk";

export interface SubscriptionDetails {
  id: string;
  status: SubscriptionStatus;
  productName: string;
  priceId: string;
  /** amount is null when nothing recurs, such as after cancellation. */
  price: { amount: string | null; currencyCode: string; cycle: { interval: Interval; frequency: number } };
  startedAt: string | null;
  pausedAt: string | null;
  canceledAt: string | null;
  scheduledChange: { action: "cancel" | "pause" | "resume"; effectiveAt: string } | null;
  nextPayment: { amount: string; currencyCode: string; date: string } | null;
  updatePaymentMethodUrl: string | null;
}

export interface RecentPayment {
  id: string;
  date: string;
  label: string;
  amount: string | null;
  currencyCode: string;
  status: string;
}

export interface PaymentMethod {
  type: string;
  last4: string | null;
}

export function toSubscriptionDetails(subscription: Subscription): SubscriptionDetails {
  const item = subscription.items[0];
  const nextTotal = subscription.nextTransaction?.details.totals.total;
  return {
    id: subscription.id,
    status: subscription.status,
    productName: item.product.name,
    priceId: item.price.id,
    // The recurring total, not the item's unit price: that's the base price, often in another currency than the customer pays.
    price: {
      amount: subscription.recurringTransactionDetails?.totals.total ?? null,
      currencyCode: subscription.currencyCode,
      cycle: { interval: subscription.billingCycle.interval, frequency: subscription.billingCycle.frequency },
    },
    startedAt: subscription.startedAt,
    pausedAt: subscription.pausedAt,
    canceledAt: subscription.canceledAt,
    scheduledChange: subscription.scheduledChange
      ? { action: subscription.scheduledChange.action, effectiveAt: subscription.scheduledChange.effectiveAt }
      : null,
    nextPayment:
      subscription.nextBilledAt && nextTotal
        ? { amount: nextTotal, currencyCode: subscription.currencyCode, date: subscription.nextBilledAt }
        : null,
    updatePaymentMethodUrl: subscription.managementUrls?.updatePaymentMethod ?? null,
  };
}

const paymentLabels: Record<string, string> = {
  subscription_recurring: "Renewal",
  subscription_update: "Plan change",
  subscription_payment_method_change: "Payment method update",
};

// The plugin's checkout creates transactions through the API, so first payments have origin `api`, not `web`.
export function paymentLabel(origin: string): string {
  return paymentLabels[origin] ?? "New";
}

export function pickPaymentMethod(payments: TransactionPaymentAttempt[]): PaymentMethod | null {
  const payment = payments.find((p) => p.status === "captured" && p.methodDetails) ?? payments.find((p) => p.methodDetails);
  if (!payment?.methodDetails) return null;
  return { type: payment.methodDetails.type, last4: payment.methodDetails.card?.last4 ?? null };
}
