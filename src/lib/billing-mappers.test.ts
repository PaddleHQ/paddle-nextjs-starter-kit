import { describe, expect, test } from "vitest";
import type { Subscription, TransactionPaymentAttempt } from "@paddle/paddle-node-sdk";
import { paymentLabel, pickPaymentMethod, toSubscriptionDetails } from "./billing-mappers";

function subscription(overrides: Record<string, unknown> = {}): Subscription {
  return {
    id: "sub_123",
    status: "active",
    currencyCode: "GBP",
    startedAt: "2026-11-23T10:00:00Z",
    pausedAt: null,
    canceledAt: null,
    nextBilledAt: "2026-12-23T10:00:00Z",
    scheduledChange: null,
    managementUrls: { updatePaymentMethod: "https://pay.example/update", cancel: "", viewSubscription: "" },
    billingCycle: { interval: "month", frequency: 1 },
    items: [
      {
        quantity: 2,
        price: { id: "pri_123", unitPrice: { amount: "1000", currencyCode: "USD" } },
        product: { name: "AeroEdit Pro", imageUrl: null },
      },
    ],
    recurringTransactionDetails: { totals: { total: "1594" } },
    nextTransaction: { details: { totals: { total: "2400" } } },
    ...overrides,
  } as unknown as Subscription;
}

describe("toSubscriptionDetails", () => {
  test("prices the subscription from its recurring total in the subscription's currency", () => {
    const details = toSubscriptionDetails(subscription());
    expect(details.price).toEqual({
      amount: "1594",
      currencyCode: "GBP",
      cycle: { interval: "month", frequency: 1 },
    });
    expect(details.productName).toBe("AeroEdit Pro");
  });

  test("keeps the price ID so the current plan can be found in the catalog", () => {
    expect(toSubscriptionDetails(subscription()).priceId).toBe("pri_123");
  });

  test("takes the next payment from the next transaction's total and billing date", () => {
    expect(toSubscriptionDetails(subscription()).nextPayment).toEqual({
      amount: "2400",
      currencyCode: "GBP",
      date: "2026-12-23T10:00:00Z",
    });
  });

  test("has no next payment when nothing is due", () => {
    const details = toSubscriptionDetails(subscription({ status: "paused", nextBilledAt: null, nextTransaction: null }));
    expect(details.nextPayment).toBe(null);
  });

  test("keeps the scheduled change's action and date", () => {
    const details = toSubscriptionDetails(
      subscription({ scheduledChange: { action: "pause", effectiveAt: "2026-12-23T10:00:00Z", resumeAt: null } }),
    );
    expect(details.scheduledChange).toEqual({ action: "pause", effectiveAt: "2026-12-23T10:00:00Z" });
  });

  test("passes through the update payment method link", () => {
    expect(toSubscriptionDetails(subscription()).updatePaymentMethodUrl).toBe("https://pay.example/update");
    expect(toSubscriptionDetails(subscription({ managementUrls: null })).updatePaymentMethodUrl).toBe(null);
  });
});

describe("paymentLabel", () => {
  test("labels a first payment as new, including the plugin's API-created checkout", () => {
    expect(paymentLabel("api")).toBe("New");
    expect(paymentLabel("web")).toBe("New");
  });

  test("labels a recurring payment as a renewal", () => {
    expect(paymentLabel("subscription_recurring")).toBe("Renewal");
  });

  test("labels a proration charge as a plan change", () => {
    expect(paymentLabel("subscription_update")).toBe("Plan change");
  });
});

describe("pickPaymentMethod", () => {
  const card = (status: string, last4: string) =>
    ({ status, methodDetails: { type: "card", card: { last4 } } }) as unknown as TransactionPaymentAttempt;

  test("prefers the captured payment's method", () => {
    expect(pickPaymentMethod([card("error", "0002"), card("captured", "4242")])).toEqual({
      type: "card",
      last4: "4242",
    });
  });

  test("has no last four digits for non-card methods", () => {
    const paypal = { status: "captured", methodDetails: { type: "paypal", card: null } } as unknown as TransactionPaymentAttempt;
    expect(pickPaymentMethod([paypal])).toEqual({ type: "paypal", last4: null });
  });

  test("returns null without payments", () => {
    expect(pickPaymentMethod([])).toBe(null);
  });
});
