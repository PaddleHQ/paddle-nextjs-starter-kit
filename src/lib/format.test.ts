import { describe, expect, test } from "vitest";
import { formatBillingCycle, formatDate, formatMoney } from "./format";

describe("formatMoney", () => {
  test("formats USD from cents", () => {
    expect(formatMoney("1000", "USD")).toBe("$10.00");
  });

  test("formats EUR with thousands separators", () => {
    expect(formatMoney("123456", "EUR")).toBe("€1,234.56");
  });

  test("formats zero-decimal currencies without dividing", () => {
    expect(formatMoney("1000", "JPY")).toBe("¥1,000");
    expect(formatMoney("20276", "VND")).toBe("₫20,276");
  });

  test("uses Paddle's two decimals where Intl uses none", () => {
    expect(formatMoney("25200", "HUF")).toBe("HUF\u00a0252.00");
    expect(formatMoney("298000", "COP")).toBe("COP\u00a02,980.00");
  });
});

describe("formatDate", () => {
  test("formats an ISO timestamp as a short UTC date", () => {
    expect(formatDate("2026-12-23T10:00:00Z")).toBe("Dec 23, 2026");
  });

  test("uses the UTC day, not the local one", () => {
    expect(formatDate("2026-12-23T23:30:00Z")).toBe("Dec 23, 2026");
  });
});

describe("formatBillingCycle", () => {
  test("formats a single interval as a suffix", () => {
    expect(formatBillingCycle({ interval: "month", frequency: 1 })).toBe("/month");
  });

  test("formats a multiple interval in words", () => {
    expect(formatBillingCycle({ interval: "month", frequency: 3 })).toBe("every 3 months");
  });
});
