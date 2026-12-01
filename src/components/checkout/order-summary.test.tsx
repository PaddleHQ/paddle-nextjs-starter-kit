import type { CheckoutEventsData } from "@paddle/paddle-js";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { tiers } from "@/lib/catalog";
import { OrderSummary } from "./order-summary";

const pro = tiers.find((tier) => tier.id === "pro")!;

const checkout = (totals: Partial<CheckoutEventsData["totals"]>, recurringTotal = 24) =>
  ({
    currency_code: "GBP",
    totals: { subtotal: 20, discount: 0, tax: 4, total: 24, ...totals },
    recurring_totals: { total: recurringTotal },
  }) as unknown as CheckoutEventsData;

describe("OrderSummary", () => {
  it("links each billing period to its own catalog price", () => {
    render(<OrderSummary tier={pro} interval="month" checkout={null} />);

    const monthly = screen.getByRole("link", { name: "Monthly" });
    const yearly = screen.getByRole("link", { name: "Yearly" });
    expect(monthly.getAttribute("href")).toBe("/checkout/pri_pro_month");
    expect(monthly.getAttribute("aria-current")).toBe("page");
    expect(yearly.getAttribute("href")).toBe("/checkout/pri_pro_year");
    expect(yearly.getAttribute("aria-current")).toBeNull();
  });

  it("shows a placeholder until checkout reports totals", () => {
    render(<OrderSummary tier={pro} interval="month" checkout={null} />);

    expect(screen.getByLabelText("Loading totals")).toBeDefined();
  });

  it("shows the totals from checkout events in the checkout currency", () => {
    render(<OrderSummary tier={pro} interval="month" checkout={checkout({})} />);

    expect(screen.getByText("Due today").nextElementSibling?.textContent).toBe("£24.00");
    expect(screen.getByText("Tax").nextElementSibling?.textContent).toBe("£4.00");
    expect(screen.queryByText("Discount")).toBeNull();
  });

  it("shows a discount and what renewals will cost after it", () => {
    render(<OrderSummary tier={pro} interval="year" checkout={checkout({ discount: 5, total: 19 })} />);

    expect(screen.getByText("Discount").nextElementSibling?.textContent).toBe("−£5.00");
    expect(screen.getByText("Then £24.00 per year")).toBeDefined();
  });
});
