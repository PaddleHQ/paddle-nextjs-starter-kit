import { beforeEach, describe, expect, it, vi } from "vitest";
import { hasPaid } from "./payment";

const mocks = vi.hoisted(() => ({ getTransaction: vi.fn() }));

vi.mock("@/lib/paddle", () => ({
  paddleClient: { transactions: { get: (...args: unknown[]) => mocks.getTransaction(...args) } },
}));

const transaction = (userId: string | undefined, status: string) => ({
  status,
  customData: userId ? { userId } : null,
});

describe("hasPaid", () => {
  beforeEach(() => {
    mocks.getTransaction.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it.each(["paid", "completed"])("is true for the user's own %s transaction", async (status) => {
    mocks.getTransaction.mockResolvedValue(transaction("user_1", status));

    await expect(hasPaid("user_1", "txn_01abc")).resolves.toBe(true);
    expect(mocks.getTransaction).toHaveBeenCalledWith("txn_01abc");
  });

  it.each(["draft", "ready", "billed", "canceled", "past_due"])("is false while the transaction is %s", async (status) => {
    mocks.getTransaction.mockResolvedValue(transaction("user_1", status));

    await expect(hasPaid("user_1", "txn_01abc")).resolves.toBe(false);
    expect(mocks.getTransaction).toHaveBeenCalledTimes(1);
  });

  it("is false for a paid transaction that belongs to someone else", async () => {
    mocks.getTransaction.mockResolvedValue(transaction("user_2", "completed"));
    await expect(hasPaid("user_1", "txn_01abc")).resolves.toBe(false);

    mocks.getTransaction.mockResolvedValue(transaction(undefined, "completed"));
    await expect(hasPaid("user_1", "txn_01abc")).resolves.toBe(false);
    expect(mocks.getTransaction).toHaveBeenCalledTimes(2);
  });

  it.each([undefined, "", "sub_01abc", "txn_01abc/../customers"])("doesn't ask Paddle about %j", async (transactionId) => {
    await expect(hasPaid("user_1", transactionId)).resolves.toBe(false);
    expect(mocks.getTransaction).not.toHaveBeenCalled();
  });

  it("is false when Paddle can't find the transaction", async () => {
    mocks.getTransaction.mockRejectedValue(new Error("not_found"));

    await expect(hasPaid("user_1", "txn_01abc")).resolves.toBe(false);
    expect(mocks.getTransaction).toHaveBeenCalledWith("txn_01abc");
  });
});
