import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { tiers } from "@/lib/catalog";
import { CountryProvider } from "./country-context";
import { LocalizationBanner } from "./localization-banner";
import { PricingTable } from "./pricing-table";

const mocks = vi.hoisted(() => ({ PricePreview: vi.fn() }));

// A stable object, as usePaddle returns, so the preview effect doesn't refetch on every render.
const paddleState = { status: "ready", paddle: { PricePreview: mocks.PricePreview } } as const;
vi.mock("@/components/paddle/use-paddle", () => ({ usePaddle: () => paddleState }));
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

type Amount = { total: number; tax: number };
// UK prices include 20% VAT; yearly is ten times monthly. Amounts in pence.
const GB_PRICES: Record<string, Amount> = {
  pri_starter_month: { total: 800, tax: 133 },
  pri_starter_year: { total: 8000, tax: 1333 },
  pri_pro_month: { total: 2400, tax: 400 },
  pri_pro_year: { total: 24000, tax: 4000 },
  pri_advanced_month: { total: 4800, tax: 800 },
  pri_advanced_year: { total: 48000, tax: 8000 },
};

const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;

function previewResponse(countryCode: string, prices = GB_PRICES, currencyCode = "GBP") {
  return {
    data: {
      currencyCode,
      address: { countryCode },
      details: {
        lineItems: Object.entries(prices).map(([id, { total, tax }]) => ({
          price: { id },
          totals: { subtotal: String(total - tax), tax: String(tax), total: String(total) },
          formattedTotals: { total: pounds(total), tax: pounds(tax) },
        })),
      },
    },
  };
}

function renderPricing() {
  return render(
    <CountryProvider>
      <LocalizationBanner />
      <PricingTable tiers={tiers} heading={<h1>Simple pricing.</h1>} intro={<p>Plans for every team.</p>} />
    </CountryProvider>,
  );
}

const column = (name: string) => screen.getByRole("heading", { name }).closest("article") as HTMLElement;
const choose = (name: string) => within(column(name)).getByRole("link", { name: `Choose ${name}` });

describe("PricingTable", () => {
  beforeEach(() => {
    mocks.PricePreview.mockResolvedValue(previewResponse("GB"));
  });

  it("shows localised monthly prices with the tax they include", async () => {
    renderPricing();

    expect(await within(column("Pro")).findByText("£24")).toBeDefined();
    expect(within(column("Pro")).getByText("/month")).toBeDefined();
    expect(within(column("Pro")).getByText("Includes £4.00 tax")).toBeDefined();
    expect(within(column("Starter")).getByText("Includes £1.33 tax")).toBeDefined();
    expect(choose("Pro").getAttribute("href")).toBe("/checkout/pri_pro_month");
  });

  it("asks Paddle for every catalog price in one preview, letting it detect the country", async () => {
    renderPricing();
    await screen.findByText("£24");

    expect(mocks.PricePreview).toHaveBeenCalledWith({
      items: tiers.flatMap((tier) => [tier.prices.month, tier.prices.year]).map((priceId) => ({ priceId, quantity: 1 })),
    });
  });

  it("switches to yearly price IDs and shows the monthly equivalent", async () => {
    renderPricing();
    await screen.findByText("£24");

    await userEvent.click(screen.getByRole("button", { name: "Yearly" }));

    expect(screen.getByRole("button", { name: "Yearly" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Monthly" }).getAttribute("aria-pressed")).toBe("false");
    expect(choose("Pro").getAttribute("href")).toBe("/checkout/pri_pro_year");
    expect(choose("Advanced").getAttribute("href")).toBe("/checkout/pri_advanced_year");
    expect(within(column("Pro")).getByText("£240")).toBeDefined();
    expect(within(column("Pro")).getByText("/year")).toBeDefined();
    expect(within(column("Pro")).getByText("£20 a month, includes £3.33 tax")).toBeDefined();
    expect(within(column("Starter")).getByText("£6.67 a month, includes £1.11 tax")).toBeDefined();
  });

  it("says how many months yearly billing saves", async () => {
    renderPricing();

    expect(await screen.findByText("Pay yearly and get two months free.")).toBeDefined();
  });

  it("falls back to the best percentage when plans save different amounts", async () => {
    mocks.PricePreview.mockResolvedValue(
      previewResponse("GB", { ...GB_PRICES, pri_pro_year: { total: 19200, tax: 3200 } }),
    );
    renderPricing();

    expect(await screen.findByText("Pay yearly and save up to 33%.")).toBeDefined();
  });

  it("marks only the featured plan as most popular", async () => {
    renderPricing();
    await screen.findByText("£24");

    expect(within(column("Pro")).getByText("Most popular")).toBeDefined();
    expect(within(column("Starter")).queryByText("Most popular")).toBeNull();
  });

  it("names the currency and country the prices are for", async () => {
    renderPricing();

    expect(
      await screen.findByText("Prices in GBP for the United Kingdom. Tax is included where it applies."),
    ).toBeDefined();
  });

  it("says tax is added at checkout where prices don't include it", async () => {
    const usPrices = Object.fromEntries(Object.entries(GB_PRICES).map(([id, { total }]) => [id, { total, tax: 0 }]));
    mocks.PricePreview.mockResolvedValue(previewResponse("US", usPrices, "USD"));
    renderPricing();

    expect(await within(column("Pro")).findByText("Tax calculated at checkout")).toBeDefined();
  });

  it("shows the detected country and re-prices when another is picked", async () => {
    renderPricing();
    const select = await screen.findByRole("combobox", { name: "Show prices for" });
    expect(await within(select).findByRole("option", { name: "United Kingdom (detected)" })).toBeDefined();

    mocks.PricePreview.mockResolvedValue(previewResponse("DE"));
    await userEvent.selectOptions(select, "DE");

    expect(mocks.PricePreview).toHaveBeenLastCalledWith(expect.objectContaining({ address: { countryCode: "DE" } }));
  });

  it("says prices are unavailable when Paddle can't preview them", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.PricePreview.mockRejectedValue(new Error("network"));
    renderPricing();

    expect(await screen.findAllByText("Price unavailable right now")).toHaveLength(tiers.length);
    // Visitors can still start checkout; Paddle shows the real price there.
    expect(choose("Pro").getAttribute("href")).toBe("/checkout/pri_pro_month");
  });
});
