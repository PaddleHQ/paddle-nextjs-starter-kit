import { afterEach, describe, expect, it, vi } from "vitest";
import { findCatalogPrice, plans } from "./catalog";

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

describe("loading the catalog", () => {
  afterEach(() => {
    vi.doUnmock("@/catalog/catalog.json");
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  async function loadWith(json: unknown) {
    vi.resetModules();
    vi.doMock("@/catalog/catalog.json", () => ({ default: json }));
    return import("./catalog");
  }

  it("tells you to re-seed when the file is malformed", async () => {
    await expect(loadWith({ environment: "sandbox", tiers: [] })).rejects.toThrow(/Run `pnpm seed`/);
  });

  it("refuses a catalog seeded for another Paddle environment", async () => {
    vi.stubEnv("SKIP_ENV_VALIDATION", "");
    vi.stubEnv("NEXT_PUBLIC_PADDLE_ENV", "sandbox");
    vi.stubEnv("NEXT_PUBLIC_PADDLE_CLIENT_TOKEN", "test_token");
    vi.stubEnv("PADDLE_API_KEY", "pdl_sdbx_apikey_x");
    vi.stubEnv("PADDLE_NOTIFICATION_WEBHOOK_SECRET", "secret");
    vi.stubEnv("DATABASE_URL", "postgres://localhost/test");
    vi.stubEnv("BETTER_AUTH_SECRET", "x".repeat(32));
    vi.stubEnv("BETTER_AUTH_URL", "http://localhost:3000");
    const { default: fixture } = await import("@/test/catalog.json");

    await expect(loadWith({ ...fixture, environment: "production" })).rejects.toThrow(
      /seeded for production but NEXT_PUBLIC_PADDLE_ENV is sandbox/,
    );
  });
});
