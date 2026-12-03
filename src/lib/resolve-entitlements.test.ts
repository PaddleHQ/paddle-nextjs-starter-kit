import { describe, expect, test } from "vitest";
import type { Tier } from "@/lib/catalog";
import { pickSubscription, resolveEntitlements } from "./resolve-entitlements";

const tiers: Tier[] = [
  {
    id: "starter",
    name: "Starter",
    description: "",
    features: ["1 workspace"],
    featured: false,
    productId: "pro_starter",
    prices: { month: "pri_starter_month", year: "pri_starter_year" },
  },
  {
    id: "pro",
    name: "Pro",
    description: "",
    features: ["Integrations", "Unlimited workspaces"],
    featured: true,
    productId: "pro_pro",
    prices: { month: "pri_pro_month", year: "pri_pro_year" },
  },
];

const row = (status: string, plan: string | null = "pro", priceId: string | null = "pri_pro_year") => ({
  status,
  plan,
  priceId,
  paddleSubscriptionId: "sub_123",
});

describe("pickSubscription", () => {
  test("returns null when the user has no rows", () => {
    expect(pickSubscription([])).toBe(null);
  });

  test("prefers a non-canceled row over a newer canceled row", () => {
    const active = { status: "active", createdAt: new Date("2026-01-01") };
    const canceled = { status: "canceled", createdAt: new Date("2026-06-01") };
    expect(pickSubscription([canceled, active])).toBe(active);
  });

  test("returns the most recent non-canceled row", () => {
    const older = { status: "paused", createdAt: new Date("2026-01-01") };
    const newer = { status: "active", createdAt: new Date("2026-06-01") };
    expect(pickSubscription([older, newer])).toBe(newer);
  });

  test("returns the most recent canceled row when every row is canceled", () => {
    const older = { status: "canceled", createdAt: new Date("2026-01-01") };
    const newer = { status: "canceled", createdAt: new Date("2026-06-01") };
    expect(pickSubscription([newer, older])).toBe(newer);
  });
});

describe("resolveEntitlements", () => {
  test("gives no access without a subscription", () => {
    expect(resolveEntitlements(null, tiers)).toEqual({
      hasAccess: false,
      plan: null,
      interval: null,
      status: null,
      subscriptionId: null,
      features: [],
    });
  });

  for (const status of ["active", "trialing", "past_due"]) {
    test(`gives access to the plan's features when ${status}`, () => {
      const result = resolveEntitlements(row(status), tiers);
      expect(result.hasAccess).toBe(true);
      expect(result.plan?.id).toBe("pro");
      expect(result.interval).toBe("year");
      expect(result.status).toBe(status);
      expect(result.subscriptionId).toBe("sub_123");
      expect(result.features).toEqual(["Integrations", "Unlimited workspaces"]);
    });
  }

  for (const status of ["paused", "canceled"]) {
    test(`keeps the plan but gives no access when ${status}`, () => {
      const result = resolveEntitlements(row(status), tiers);
      expect(result.hasAccess).toBe(false);
      expect(result.plan?.id).toBe("pro");
      expect(result.status).toBe(status);
      expect(result.features).toEqual([]);
    });
  }

  test("reads the billing interval from the subscription's price", () => {
    expect(resolveEntitlements(row("active", "pro", "pri_pro_month"), tiers).interval).toBe("month");
    expect(resolveEntitlements(row("active", "pro", "pri_legacy"), tiers).interval).toBeNull();
    expect(resolveEntitlements(row("active", "pro", null), tiers).interval).toBeNull();
  });

  test("gives no access when the row has no plan", () => {
    const result = resolveEntitlements(row("active", null), tiers);
    expect(result.hasAccess).toBe(false);
    expect(result.plan).toBe(null);
  });

  test("gives no access when the plan isn't in the catalog", () => {
    const result = resolveEntitlements(row("active", "unknown"), tiers);
    expect(result.hasAccess).toBe(false);
    expect(result.plan).toBe(null);
  });
});
