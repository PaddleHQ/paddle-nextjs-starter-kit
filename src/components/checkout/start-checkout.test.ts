import { beforeEach, describe, expect, it, vi } from "vitest";
import { tiers } from "@/lib/catalog";
import { startCheckout } from "./start-checkout";

const checkout = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth-client", () => ({ authClient: { paddle: { checkout } } }));

const pro = tiers.find((tier) => tier.id === "pro")!;

describe("startCheckout", () => {
  beforeEach(() => {
    checkout.mockResolvedValue({ data: { transactionId: "txn_1", url: "/checkout?txn=txn_1", redirect: false }, error: null });
  });

  it("asks the plugin for a transaction for the plan, without leaving the page", async () => {
    await expect(startCheckout(pro, "month")).resolves.toEqual({ transactionId: "txn_1" });
    expect(checkout).toHaveBeenCalledWith({ plan: "pro", annual: false, disableRedirect: true });
  });

  it("asks for the annual price on yearly billing", async () => {
    await startCheckout(pro, "year");
    expect(checkout).toHaveBeenCalledWith({ plan: "pro", annual: true, disableRedirect: true });
  });

  it("reports an expired session so the page can send the visitor to sign up", async () => {
    checkout.mockResolvedValue({ data: null, error: { status: 401, statusText: "Unauthorized" } });
    await expect(startCheckout(pro, "month")).resolves.toEqual({ signedOut: true });
  });

  it("points an existing subscriber at the dashboard instead of a second subscription", async () => {
    checkout.mockResolvedValue({ data: null, error: { status: 400, code: "ALREADY_SUBSCRIBED" } });
    await expect(startCheckout(pro, "month")).resolves.toEqual({
      error: expect.stringContaining("already have a subscription"),
      link: { href: "/dashboard", label: "Go to your dashboard" },
    });
  });

  it.each(["EMAIL_VERIFICATION_REQUIRED", "CUSTOMER_HELD_BY_ANOTHER_USER"])(
    "explains %s as a billing account the visitor can't link themselves",
    async (code) => {
      checkout.mockResolvedValue({ data: null, error: { status: 403, code } });
      await expect(startCheckout(pro, "month")).resolves.toEqual({ error: expect.stringContaining("billing account") });
    },
  );

  it("returns an error instead of throwing when the request fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    checkout.mockRejectedValue(new Error("Network down"));
    await expect(startCheckout(pro, "month")).resolves.toEqual({ error: expect.any(String) });

    checkout.mockResolvedValue({ data: null, error: { status: 500, statusText: "Internal Server Error" } });
    await expect(startCheckout(pro, "month")).resolves.toEqual({ error: expect.any(String) });
  });
});
