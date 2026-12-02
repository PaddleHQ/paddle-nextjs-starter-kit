import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { formatBillingCycle, formatDate, formatMoney } from "./format.ts";

describe("formatMoney", () => {
  test("formats USD from cents", () => {
    assert.equal(formatMoney("1000", "USD"), "$10.00");
  });

  test("formats EUR with thousands separators", () => {
    assert.equal(formatMoney("123456", "EUR"), "€1,234.56");
  });

  test("formats zero-decimal currencies without dividing", () => {
    assert.equal(formatMoney("1000", "JPY"), "¥1,000");
    assert.equal(formatMoney("20276", "VND"), "₫20,276");
  });

  test("uses Paddle's two decimals where Intl uses none", () => {
    assert.equal(formatMoney("25200", "HUF"), "HUF\u00a0252.00");
    assert.equal(formatMoney("298000", "COP"), "COP\u00a02,980.00");
  });
});

describe("formatDate", () => {
  test("formats an ISO timestamp as a short UTC date", () => {
    assert.equal(formatDate("2026-12-23T10:00:00Z"), "Dec 23, 2026");
  });

  test("uses the UTC day, not the local one", () => {
    assert.equal(formatDate("2026-12-23T23:30:00Z"), "Dec 23, 2026");
  });
});

describe("formatBillingCycle", () => {
  test("formats a single interval as a suffix", () => {
    assert.equal(formatBillingCycle({ interval: "month", frequency: 1 }), "/month");
  });

  test("formats a multiple interval in words", () => {
    assert.equal(formatBillingCycle({ interval: "month", frequency: 3 }), "every 3 months");
  });
});
