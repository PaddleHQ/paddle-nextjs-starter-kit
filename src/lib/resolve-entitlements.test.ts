import assert from "node:assert/strict";
import { describe, test } from "node:test";
import type { Tier } from "@/lib/catalog";
import { pickSubscription, resolveEntitlements } from "./resolve-entitlements.ts";

const tiers: Tier[] = [
  {
    id: "starter",
    name: "Starter",
    description: "",
    features: ["1 workspace"],
    featured: false,
    prices: { month: "pri_starter_month", year: "pri_starter_year" },
  },
  {
    id: "pro",
    name: "Pro",
    description: "",
    features: ["Integrations", "Unlimited workspaces"],
    featured: true,
    prices: { month: "pri_pro_month", year: "pri_pro_year" },
  },
];

const row = (status: string, plan: string | null = "pro") => ({ status, plan, paddleSubscriptionId: "sub_123" });

describe("pickSubscription", () => {
  test("returns null when the user has no rows", () => {
    assert.equal(pickSubscription([]), null);
  });

  test("prefers a non-canceled row over a newer canceled row", () => {
    const active = { status: "active", createdAt: new Date("2026-01-01") };
    const canceled = { status: "canceled", createdAt: new Date("2026-06-01") };
    assert.equal(pickSubscription([canceled, active]), active);
  });

  test("returns the most recent non-canceled row", () => {
    const older = { status: "paused", createdAt: new Date("2026-01-01") };
    const newer = { status: "active", createdAt: new Date("2026-06-01") };
    assert.equal(pickSubscription([older, newer]), newer);
  });

  test("returns the most recent canceled row when every row is canceled", () => {
    const older = { status: "canceled", createdAt: new Date("2026-01-01") };
    const newer = { status: "canceled", createdAt: new Date("2026-06-01") };
    assert.equal(pickSubscription([newer, older]), newer);
  });
});

describe("resolveEntitlements", () => {
  test("gives no access without a subscription", () => {
    assert.deepEqual(resolveEntitlements(null, tiers), {
      hasAccess: false,
      plan: null,
      status: null,
      subscriptionId: null,
      features: [],
    });
  });

  for (const status of ["active", "trialing", "past_due"]) {
    test(`gives access to the plan's features when ${status}`, () => {
      const result = resolveEntitlements(row(status), tiers);
      assert.equal(result.hasAccess, true);
      assert.equal(result.plan?.id, "pro");
      assert.equal(result.status, status);
      assert.equal(result.subscriptionId, "sub_123");
      assert.deepEqual(result.features, ["Integrations", "Unlimited workspaces"]);
    });
  }

  for (const status of ["paused", "canceled"]) {
    test(`keeps the plan but gives no access when ${status}`, () => {
      const result = resolveEntitlements(row(status), tiers);
      assert.equal(result.hasAccess, false);
      assert.equal(result.plan?.id, "pro");
      assert.equal(result.status, status);
      assert.deepEqual(result.features, []);
    });
  }

  test("gives no access when the row has no plan", () => {
    const result = resolveEntitlements(row("active", null), tiers);
    assert.equal(result.hasAccess, false);
    assert.equal(result.plan, null);
  });

  test("gives no access when the plan isn't in the catalog", () => {
    const result = resolveEntitlements(row("active", "unknown"), tiers);
    assert.equal(result.hasAccess, false);
    assert.equal(result.plan, null);
  });
});
