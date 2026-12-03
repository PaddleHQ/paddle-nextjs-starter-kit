import { describe, expect, it } from "vitest";
import type { LocalisedPrice, PricePreviewState } from "@/components/pricing/use-price-preview";
import { tiers } from "@/lib/catalog";
import { yearlySaving } from "./use-yearly-saving";

const pro = tiers.find((tier) => tier.id === "pro")!;

const price = (totalMinor: number) => ({ totalMinor }) as LocalisedPrice;

const preview = (monthMinor: number, yearMinor: number): PricePreviewState => ({
  status: "ready",
  countryCode: "GB",
  currencyCode: "GBP",
  prices: { [pro.prices.month]: price(monthMinor), [pro.prices.year]: price(yearMinor) },
});

describe("yearlySaving", () => {
  it("is what twelve monthly payments cost over the yearly price", () => {
    expect(yearlySaving(preview(2400, 24000), pro, "GBP")).toEqual({ status: "ready", amount: "£48" });
  });

  it("is nothing when yearly costs the same or more", () => {
    expect(yearlySaving(preview(2400, 28800), pro, "GBP")).toEqual({ status: "none" });
  });

  it("is nothing when the prices are in a different currency from the checkout", () => {
    expect(yearlySaving(preview(2400, 24000), pro, "EUR")).toEqual({ status: "none" });
  });

  it("is still loading until Paddle returns prices", () => {
    expect(yearlySaving({ status: "loading" }, pro, "GBP")).toEqual({ status: "loading" });
  });
});
