import { describe, expect, test } from "vitest";
import { PLACEHOLDER_PRICE_ID, type Tier } from "./catalog";
import { planChangeProration, resolvePlanChange } from "./plan-change";

const tier = (id: string): Tier => ({
  id,
  name: id,
  description: "",
  features: [],
  featured: false,
  prices: { month: `pri_${id}_month`, year: `pri_${id}_year` },
});
const tiers = [tier("starter"), tier("pro")];

const current = { id: "sub_123", status: "active", scheduledChange: null, priceId: "pri_pro_month" } as const;
const request = { subscriptionId: "sub_123", tierId: "starter", interval: "month" } as const;

describe("planChangeProration", () => {
  test("bills or credits a plan change straight away", () => {
    expect(planChangeProration({ subscription: { status: "active" } })).toBe("prorated_immediately");
  });

  test("doesn't bill a change made during a trial, the only mode Paddle accepts then", () => {
    expect(planChangeProration({ subscription: { status: "trialing" } })).toBe("do_not_bill");
  });
});

describe("resolvePlanChange", () => {
  test("turns a tier and interval into the plugin's plan and annual flag", () => {
    expect(resolvePlanChange(current, request, tiers)).toEqual({ ok: true, plan: "starter", annual: false });
    expect(resolvePlanChange(current, { ...request, interval: "year" }, tiers)).toEqual({
      ok: true,
      plan: "starter",
      annual: true,
    });
  });

  test("refuses a tier whose price in src/catalog.ts is still a placeholder", () => {
    const unfinished = { ...tier("starter"), prices: { month: PLACEHOLDER_PRICE_ID, year: "pri_starter_year" } } as Tier;
    expect(resolvePlanChange(current, request, [unfinished, tier("pro")])).toEqual({
      ok: false,
      error: "We couldn't find that plan",
    });
    expect(resolvePlanChange(current, { ...request, interval: "year" }, [unfinished, tier("pro")])).toEqual({
      ok: true,
      plan: "starter",
      annual: true,
    });
  });

  test("allows switching the same tier to the other interval", () => {
    const result = resolvePlanChange(current, { ...request, tierId: "pro", interval: "year" }, tiers);
    expect(result).toEqual({ ok: true, plan: "pro", annual: true });
  });

  test("rejects a subscription that isn't the user's current one", () => {
    expect(resolvePlanChange(null, request, tiers).ok).toBe(false);
    expect(resolvePlanChange({ ...current, id: "sub_other" }, request, tiers).ok).toBe(false);
  });

  test("rejects a change while paused, past due or canceled", () => {
    for (const status of ["paused", "past_due", "canceled"] as const) {
      const result = resolvePlanChange({ ...current, status }, request, tiers);
      expect(result).toEqual({ ok: false, error: "Your plan can't be changed right now." });
    }
  });

  test("rejects a change while a pause or cancel is scheduled", () => {
    const scheduledChange = { action: "cancel", effectiveAt: "2026-12-23T10:00:00Z" } as const;
    const result = resolvePlanChange({ ...current, scheduledChange }, request, tiers);
    expect(result).toEqual({ ok: false, error: "Your plan can't be changed right now." });
  });

  test("rejects a tier that isn't in the catalog", () => {
    expect(resolvePlanChange(current, { ...request, tierId: "enterprise" }, tiers).ok).toBe(false);
  });

  test("rejects the plan the user is already on", () => {
    const result = resolvePlanChange(current, { ...request, tierId: "pro" }, tiers);
    expect(result).toEqual({ ok: false, error: "You're already on this plan." });
  });
});
