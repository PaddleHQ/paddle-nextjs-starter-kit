import { describe, expect, it } from "vitest";
import type { Tier } from "./catalog";
import { type PaddlePrice, priceProblems } from "./catalog-prices";

const pro: Tier = {
  id: "pro",
  name: "Pro",
  description: "",
  features: [],
  featured: false,
  prices: { month: "pri_month", year: "pri_year" },
};

const recurring = (id: string, interval: "month" | "year", frequency = 1): PaddlePrice => ({
  id,
  status: "active",
  billingCycle: { interval, frequency },
});

describe("priceProblems", () => {
  it("accepts active recurring prices that bill on the tier's interval", () => {
    expect(priceProblems([pro], [recurring("pri_month", "month"), recurring("pri_year", "year")], "sandbox")).toEqual([]);
  });

  it("points at the other environment when Paddle doesn't know a price", () => {
    expect(priceProblems([pro], [recurring("pri_month", "month")], "sandbox")).toEqual([
      "Pro yearly (pri_year) isn't in your Paddle sandbox account. Is it from production, or another account?",
    ]);
  });

  it("flags archived and one-time prices", () => {
    const found: PaddlePrice[] = [
      { ...recurring("pri_month", "month"), status: "archived" },
      { id: "pri_year", status: "active", billingCycle: null },
    ];
    expect(priceProblems([pro], found, "production")).toEqual([
      "Pro monthly (pri_month) is archived in Paddle.",
      "Pro yearly (pri_year) is a one-time price. It needs to be recurring.",
    ]);
  });

  it("flags a price that bills on a different interval", () => {
    expect(priceProblems([pro], [recurring("pri_month", "month", 3), recurring("pri_year", "month")], "sandbox")).toEqual([
      "Pro monthly (pri_month) bills every 3 months, not every month.",
      "Pro yearly (pri_year) bills every month, not every year.",
    ]);
  });
});
