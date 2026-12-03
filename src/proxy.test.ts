// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "./proxy";

const request = (path: string, cookie?: string) =>
  new NextRequest(`http://localhost:3000${path}`, { headers: cookie ? { cookie } : {} });

describe("proxy", () => {
  it("sends signed-out buyers to sign up, keeping the checkout to return to", () => {
    const response = proxy(request("/checkout/pri_pro_month"));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/signup?callbackURL=%2Fcheckout%2Fpri_pro_month",
    );
  });

  it("sends other signed-out visitors to log in", () => {
    const response = proxy(request("/checkout/success?txn=txn_1"));

    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/login?callbackURL=%2Fcheckout%2Fsuccess%3Ftxn%3Dtxn_1",
    );
  });

  it("lets requests with a session cookie through", () => {
    const response = proxy(request("/dashboard", "better-auth.session_token=abc"));

    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("x-middleware-next")).toBe("1");
  });
});
