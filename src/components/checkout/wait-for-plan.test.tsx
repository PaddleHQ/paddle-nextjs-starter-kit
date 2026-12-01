import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WaitForPlan } from "./wait-for-plan";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

describe("WaitForPlan", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("re-renders the page every 2 seconds while the webhook catches up", () => {
    render(<WaitForPlan>Confirming your plan…</WaitForPlan>);
    expect(refresh).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(2000));
    expect(refresh).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(2000));
    expect(refresh).toHaveBeenCalledTimes(2);
    expect(screen.getByText("Confirming your plan…")).toBeDefined();
  });

  it("stops after about a minute and reassures the customer", () => {
    render(<WaitForPlan>Confirming your plan…</WaitForPlan>);

    for (let attempt = 0; attempt < 30; attempt++) act(() => vi.advanceTimersByTime(2000));
    expect(refresh).toHaveBeenCalledTimes(30);
    expect(screen.getByRole("status").textContent).toContain("Your payment went through");
    expect(screen.getByRole("link", { name: "Go to your dashboard" }).getAttribute("href")).toBe("/dashboard");

    act(() => vi.advanceTimersByTime(60_000));
    expect(refresh).toHaveBeenCalledTimes(30);
  });
});
