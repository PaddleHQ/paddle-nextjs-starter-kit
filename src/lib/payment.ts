import type { TransactionStatus } from "@paddle/paddle-node-sdk";
import { paddleClient } from "@/lib/paddle";

const PAID_STATUSES: TransactionStatus[] = ["paid", "completed"];

/** Whether Paddle has taken payment for this transaction and our checkout created it for this user. */
export async function hasPaid(userId: string, transactionId: string | undefined): Promise<boolean> {
  // The ID comes from the URL, so don't send Paddle anything that isn't shaped like one.
  if (!transactionId || !/^txn_[a-z0-9]+$/.test(transactionId)) return false;
  try {
    const transaction = await paddleClient.transactions.get(transactionId);
    return transaction.customData?.userId === userId && PAID_STATUSES.includes(transaction.status);
  } catch (error) {
    console.error("Couldn't look up the transaction", error);
    return false;
  }
}
