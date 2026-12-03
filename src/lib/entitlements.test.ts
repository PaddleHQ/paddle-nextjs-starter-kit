import { beforeEach, describe, expect, it, vi } from "vitest";
import { getEntitlements } from "./entitlements";

const mocks = vi.hoisted(() => ({
  userRows: vi.fn(),
  listCustomers: vi.fn(),
  listSubscriptions: vi.fn(),
}));

vi.mock("@/db", () => {
  const query = { from: () => query, where: () => query, limit: () => mocks.userRows() };
  return { db: { select: () => query } };
});
vi.mock("@/db/schema", () => ({ user: { id: "id", email: "email" } }));
vi.mock("@/lib/paddle", () => ({
  paddleClient: {
    customers: { list: (...args: unknown[]) => ({ next: () => mocks.listCustomers(...args) }) },
    subscriptions: { list: (...args: unknown[]) => ({ next: () => mocks.listSubscriptions(...args) }) },
  },
}));

const subscription = (userId: string | undefined, priceId: string, status = "active") => ({
  status,
  customData: userId ? { userId } : null,
  items: [{ price: { id: priceId } }],
});

describe("getEntitlements", () => {
  beforeEach(() => {
    mocks.userRows.mockResolvedValue([{ email: "ada@example.com" }]);
    mocks.listCustomers.mockResolvedValue([{ id: "ctm_1" }]);
    mocks.listSubscriptions.mockResolvedValue([]);
  });

  it("returns the plan from the user's subscription", async () => {
    mocks.listSubscriptions.mockResolvedValue([subscription("user_1", "pri_pro_year", "trialing")]);

    await expect(getEntitlements("user_1")).resolves.toEqual({
      plan: { tierId: "pro", name: "Pro", interval: "year" },
      status: "trialing",
      features: ["Unlimited projects", "Version history"],
    });
    expect(mocks.listSubscriptions).toHaveBeenCalledWith(
      expect.objectContaining({ customerId: ["ctm_1"], status: ["active", "trialing", "past_due"] }),
    );
  });

  it("ignores subscriptions tagged with another user, even with the same email", async () => {
    mocks.listSubscriptions.mockResolvedValue([subscription("user_2", "pri_pro_month"), subscription(undefined, "pri_pro_month")]);

    await expect(getEntitlements("user_1")).resolves.toMatchObject({ plan: null, features: [] });
  });

  it("ignores subscriptions for prices outside the catalog", async () => {
    mocks.listSubscriptions.mockResolvedValue([subscription("user_1", "pri_legacy")]);

    await expect(getEntitlements("user_1")).resolves.toMatchObject({ plan: null });
  });

  it("returns no plan before Paddle knows the customer", async () => {
    mocks.listCustomers.mockResolvedValue([]);

    await expect(getEntitlements("user_1")).resolves.toMatchObject({ plan: null });
    expect(mocks.listSubscriptions).not.toHaveBeenCalled();
  });

  it("returns no plan for an unknown user", async () => {
    mocks.userRows.mockResolvedValue([]);

    await expect(getEntitlements("missing")).resolves.toMatchObject({ plan: null });
    expect(mocks.listCustomers).not.toHaveBeenCalled();
  });
});
