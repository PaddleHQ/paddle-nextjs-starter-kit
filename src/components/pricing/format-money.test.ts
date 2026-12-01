import { describe, expect, it } from "vitest";
import { formatMinor, wholeAmount } from "./format-money";

describe("formatMinor", () => {
  it("uses the currency's decimals", () => {
    expect(formatMinor(667, "GBP")).toBe("£6.67");
    expect(formatMinor(1200, "JPY")).toBe("¥1,200");
  });

  it("rounds fractions of the smallest unit", () => {
    expect(formatMinor(8000 / 12, "GBP")).toBe("£6.67");
  });

  it("drops .00 from whole amounts", () => {
    expect(formatMinor(2000, "USD")).toBe("$20");
  });
});

describe("wholeAmount", () => {
  it.each([
    ["£24.00", "£24"],
    ["24,00 €", "24 €"],
    ["£6.67", "£6.67"],
  ])("%s → %s", (input, expected) => {
    expect(wholeAmount(input)).toBe(expected);
  });
});
