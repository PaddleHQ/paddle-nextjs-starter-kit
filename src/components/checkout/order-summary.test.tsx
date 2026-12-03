import type { CheckoutEventsData } from "@paddle/paddle-js";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import { tiers, type Interval } from "@/lib/catalog";
import { OrderSummary } from "./order-summary";

const pro = tiers.find((tier) => tier.id === "pro")!;

const checkout = (totals: Partial<CheckoutEventsData["totals"]>, interval: Interval = "month") =>
  ({
    currency_code: "GBP",
    items: [{ price_id: pro.prices[interval] }],
    totals: { subtotal: 20, discount: 0, tax: 4, total: 24, ...totals },
    recurring_totals: { total: 24 },
  }) as unknown as CheckoutEventsData;

function renderSummary(props: Partial<ComponentProps<typeof OrderSummary>>) {
  const onIntervalChange = vi.fn();
  render(
    <OrderSummary
      tier={pro}
      interval="month"
      checkout={checkout({})}
      saving={{ status: "none" }}
      onIntervalChange={onIntervalChange}
      {...props}
    />,
  );
  return onIntervalChange;
}

describe("OrderSummary", () => {
  it("switches billing period without leaving the page", async () => {
    const onIntervalChange = renderSummary({});

    expect(screen.getByRole("button", { name: "Monthly" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByRole("link")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Yearly" }));
    expect(onIntervalChange).toHaveBeenCalledWith("year");
  });

  it("keeps the switch off until the checkout has loaded", () => {
    renderSummary({ checkout: null });

    expect(screen.getByRole("button", { name: "Yearly" })).toHaveProperty("disabled", true);
  });

  it("offers the yearly saving while monthly is selected", async () => {
    const onIntervalChange = renderSummary({ saving: { status: "ready", amount: "£48" } });

    expect(screen.getByText("Save £48 a year").closest("[aria-hidden='true']")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Switch to yearly" }));
    expect(onIntervalChange).toHaveBeenCalledWith("year");
  });

  it("confirms the saving once yearly is selected", () => {
    renderSummary({ interval: "year", checkout: checkout({}, "year"), saving: { status: "ready", amount: "£48" } });

    expect(screen.getByText("You’re saving £48 a year").getAttribute("aria-hidden")).toBe("false");
    expect(screen.queryByRole("button", { name: "Switch to yearly" })).toBeNull();
  });

  it("shows no offer when yearly isn't cheaper", () => {
    renderSummary({ saving: { status: "none" } });

    expect(screen.queryByText(/a year/)).toBeNull();
  });

  it("keeps the old totals, marked busy, while Paddle swaps the price", () => {
    renderSummary({ interval: "year" });

    const totals = screen.getByText("Due today").closest("dl")!;
    expect(totals.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("Due today").nextElementSibling?.textContent).toBe("£24.00");
  });

  it("shows a placeholder until checkout reports totals", () => {
    renderSummary({ checkout: null });

    expect(screen.getByLabelText("Loading totals")).toBeDefined();
  });

  it("shows the totals from checkout events in the checkout currency", () => {
    renderSummary({});

    expect(screen.getByText("Due today").nextElementSibling?.textContent).toBe("£24.00");
    expect(screen.getByText("Tax").nextElementSibling?.textContent).toBe("£4.00");
    expect(screen.queryByText("Discount")).toBeNull();
  });

  it("shows a discount and what renewals will cost after it", () => {
    renderSummary({ interval: "year", checkout: checkout({ discount: 5, total: 19 }, "year") });

    expect(screen.getByText("Discount").nextElementSibling?.textContent).toBe("−£5.00");
    expect(screen.getByText("Then £24.00 per year")).toBeDefined();
  });
});
