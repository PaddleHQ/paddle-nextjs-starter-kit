import { afterEach, describe, expect, it, vi } from "vitest";
import { PLACEHOLDER_PRICE_ID, type Tier, catalogProblems, findCatalogPrice, plans, tiers } from "./catalog";

describe("findCatalogPrice", () => {
  it("finds a monthly price", () => {
    expect(findCatalogPrice("pri_pro_month")).toMatchObject({ tier: { id: "pro" }, interval: "month" });
  });

  it("finds a yearly price", () => {
    expect(findCatalogPrice("pri_starter_year")).toMatchObject({ tier: { id: "starter" }, interval: "year" });
  });

  it.each(["pri_not_in_catalog", "pro_pro", ""])("rejects %j", (priceId) => {
    expect(findCatalogPrice(priceId)).toBeNull();
  });
});

describe("plans", () => {
  it("maps each tier to the Paddle Better Auth plugin shape", () => {
    expect(plans).toEqual([
      { name: "starter", priceId: "pri_starter_month", annualPriceId: "pri_starter_year" },
      { name: "pro", priceId: "pri_pro_month", annualPriceId: "pri_pro_year" },
      { name: "advanced", priceId: "pri_advanced_month", annualPriceId: "pri_advanced_year" },
    ]);
  });
});

describe("catalogProblems", () => {
  const tier = (id: string, month: string, year: string): Tier =>
    ({ id, name: id, description: "", features: [], featured: false, prices: { month, year } }) as Tier;

  it("accepts a filled-in catalog", () => {
    expect(catalogProblems(tiers)).toEqual([]);
  });

  it("allows placeholders, so a fresh copy of the kit still deploys", () => {
    const fresh = [tier("Starter", PLACEHOLDER_PRICE_ID, PLACEHOLDER_PRICE_ID), tier("Pro", PLACEHOLDER_PRICE_ID, PLACEHOLDER_PRICE_ID)];
    expect(catalogProblems(fresh)).toEqual([]);
  });

  it("rejects an ID that isn't a price, such as a product ID", () => {
    expect(catalogProblems([tier("Pro", "pro_123", "pri_pro_year")])).toEqual([
      'Pro monthly is "pro_123", which isn\'t a price ID (pri_…).',
    ]);
  });

  it("rejects a price pasted into two places", () => {
    expect(catalogProblems([tier("Starter", "pri_a", "pri_b"), tier("Pro", "pri_a", "pri_c")])).toEqual([
      "Pro monthly reuses pri_a. Each tier and interval needs its own price.",
    ]);
  });

  it("rejects a tier id used twice, since subscriptions are matched to tiers by id", () => {
    expect(catalogProblems([tier("pro", "pri_a", "pri_b"), tier("pro", "pri_c", "pri_d")])).toEqual([
      'Tier id "pro" is used twice.',
    ]);
  });

  it("rejects an empty catalog", () => {
    expect(catalogProblems([])).toEqual(["Add at least one tier."]);
  });
});

describe("loading the catalog", () => {
  afterEach(() => {
    vi.doUnmock("@/catalog");
    vi.resetModules();
  });

  async function loadWith(catalogTiers: Tier[]) {
    vi.resetModules();
    vi.doMock("@/catalog", () => ({ tiers: catalogTiers }));
    return import("./catalog");
  }

  it("is ready once every price is filled in", async () => {
    expect((await loadWith(tiers)).catalogReady).toBe(true);
  });

  it("isn't ready while any placeholder is left, and never matches one to a plan", async () => {
    const [starter, ...rest] = tiers;
    const catalog = await loadWith([{ ...starter, prices: { ...starter.prices, year: PLACEHOLDER_PRICE_ID } }, ...rest]);
    expect(catalog.catalogReady).toBe(false);
    expect(catalog.findCatalogPrice(PLACEHOLDER_PRICE_ID)).toBeNull();
  });

  it("refuses to load a catalog with a mistake and points to the docs", async () => {
    const [starter, ...rest] = tiers;
    await expect(loadWith([{ ...starter, prices: { ...starter.prices, month: "pro_123" as `pri_${string}` } }, ...rest])).rejects.toThrow(
      /src\/catalog\.ts has price IDs that won't work/,
    );
  });
});
