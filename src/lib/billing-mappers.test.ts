import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { Subscription, TransactionPaymentAttempt } from "@paddle/paddle-node-sdk";
import { paymentLabel, pickPaymentMethod, toSubscriptionDetails } from "./billing-mappers.ts";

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
        price: { unitPrice: { amount: "1000", currencyCode: "USD" } },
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
    assert.deepEqual(details.price, {
      amount: "1594",
      currencyCode: "GBP",
      cycle: { interval: "month", frequency: 1 },
    });
    assert.equal(details.productName, "AeroEdit Pro");
  });

  test("takes the next payment from the next transaction's total and billing date", () => {
    assert.deepEqual(toSubscriptionDetails(subscription()).nextPayment, {
      amount: "2400",
      currencyCode: "GBP",
      date: "2026-12-23T10:00:00Z",
    });
  });

  test("has no next payment when nothing is due", () => {
    const details = toSubscriptionDetails(subscription({ status: "paused", nextBilledAt: null, nextTransaction: null }));
    assert.equal(details.nextPayment, null);
  });

  test("keeps the scheduled change's action and date", () => {
    const details = toSubscriptionDetails(
      subscription({ scheduledChange: { action: "pause", effectiveAt: "2026-12-23T10:00:00Z", resumeAt: null } }),
    );
    assert.deepEqual(details.scheduledChange, { action: "pause", effectiveAt: "2026-12-23T10:00:00Z" });
  });

  test("passes through the update payment method link", () => {
    assert.equal(toSubscriptionDetails(subscription()).updatePaymentMethodUrl, "https://pay.example/update");
    assert.equal(toSubscriptionDetails(subscription({ managementUrls: null })).updatePaymentMethodUrl, null);
  });
});

describe("paymentLabel", () => {
  test("labels a first payment as new, including the plugin's API-created checkout", () => {
    assert.equal(paymentLabel("api"), "New");
    assert.equal(paymentLabel("web"), "New");
  });

  test("labels a recurring payment as a renewal", () => {
    assert.equal(paymentLabel("subscription_recurring"), "Renewal");
  });

  test("labels a proration charge as a plan change", () => {
    assert.equal(paymentLabel("subscription_update"), "Plan change");
  });
});

describe("pickPaymentMethod", () => {
  const card = (status: string, last4: string) =>
    ({ status, methodDetails: { type: "card", card: { last4 } } }) as unknown as TransactionPaymentAttempt;

  test("prefers the captured payment's method", () => {
    assert.deepEqual(pickPaymentMethod([card("error", "0002"), card("captured", "4242")]), {
      type: "card",
      last4: "4242",
    });
  });

  test("has no last four digits for non-card methods", () => {
    const paypal = { status: "captured", methodDetails: { type: "paypal", card: null } } as unknown as TransactionPaymentAttempt;
    assert.deepEqual(pickPaymentMethod([paypal]), { type: "paypal", last4: null });
  });

  test("returns null without payments", () => {
    assert.equal(pickPaymentMethod([]), null);
  });
});
