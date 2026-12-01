import { beforeEach, describe, expect, it, vi } from "vitest";
import { startCheckout } from "./actions";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  createTransaction: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT ${url}`);
  }),
}));

vi.mock("@/lib/session", () => ({ getSession: mocks.getSession }));
vi.mock("@/lib/paddle", () => ({ paddleClient: { transactions: { create: mocks.createTransaction } } }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));

const session = { user: { id: "user_1", email: "ada@example.com" } };

describe("startCheckout", () => {
  beforeEach(() => {
    mocks.getSession.mockResolvedValue(session);
    mocks.createTransaction.mockResolvedValue({ id: "txn_1" });
  });

  it("creates a transaction linked to the signed-in user", async () => {
    await expect(startCheckout("pri_pro_year")).resolves.toEqual({ transactionId: "txn_1", email: "ada@example.com" });
    expect(mocks.createTransaction).toHaveBeenCalledWith({
      items: [{ priceId: "pri_pro_year", quantity: 1 }],
      customData: { userId: "user_1" },
    });
  });

  it("refuses prices outside the catalog without calling Paddle", async () => {
    await expect(startCheckout("pri_attacker_chosen")).resolves.toEqual({ error: expect.any(String) });
    expect(mocks.createTransaction).not.toHaveBeenCalled();
  });

  it("refuses a non-string price ID", async () => {
    await expect(startCheckout({ priceId: "pri_pro_year" } as unknown as string)).resolves.toEqual({
      error: expect.any(String),
    });
    expect(mocks.createTransaction).not.toHaveBeenCalled();
  });

  it("sends signed-out visitors to sign up and back to the same checkout", async () => {
    mocks.getSession.mockResolvedValue(null);

    await expect(startCheckout("pri_pro_month")).rejects.toThrow("NEXT_REDIRECT");
    expect(mocks.redirect).toHaveBeenCalledWith("/signup?callbackURL=%2Fcheckout%2Fpri_pro_month");
    expect(mocks.createTransaction).not.toHaveBeenCalled();
  });

  it("returns an error instead of throwing when Paddle fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.createTransaction.mockRejectedValue(new Error("Paddle is down"));

    await expect(startCheckout("pri_pro_month")).resolves.toEqual({ error: expect.any(String) });
  });
});
