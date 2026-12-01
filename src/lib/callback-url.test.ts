import { describe, expect, it } from "vitest";
import { safeCallbackURL, withCallback } from "./callback-url";

describe("safeCallbackURL", () => {
  it.each(["/checkout/pri_123", "/dashboard?tab=billing", "/checkout/success#plan"])("keeps same-site path %s", (path) => {
    expect(safeCallbackURL(path)).toBe(path);
  });

  it.each([
    ["an absolute URL", "https://evil.example"],
    ["a protocol-relative URL", "//evil.example"],
    ["a backslash path", "/\\evil.example"],
    ["a tab before the host", "/\t/evil.example"],
    ["an encoded slash", "/%2fevil.example"],
    ["a javascript: URL", "javascript:alert(1)"],
    ["an empty string", ""],
    ["a missing value", null],
  ])("falls back to /dashboard for %s", (_, value) => {
    expect(safeCallbackURL(value)).toBe("/dashboard");
  });
});

describe("withCallback", () => {
  it("returns the path unchanged without a callback", () => {
    expect(withCallback("/signup", undefined)).toBe("/signup");
  });

  it("carries a safe callback across", () => {
    expect(withCallback("/login", "/checkout/pri_123")).toBe("/login?callbackURL=%2Fcheckout%2Fpri_123");
  });

  it("drops an unsafe callback", () => {
    expect(withCallback("/login", "https://evil.example")).toBe("/login?callbackURL=%2Fdashboard");
  });
});
