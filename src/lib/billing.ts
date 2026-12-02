import "server-only";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import {
  type PaymentMethod,
  type RecentPayment,
  type SubscriptionDetails,
  paymentLabel,
  pickPaymentMethod,
  toSubscriptionDetails,
} from "@/lib/billing-mappers";
import { getUserSubscriptionRow } from "@/lib/entitlements";
import { paddleSdk } from "@/lib/paddle";

export type { PaymentMethod, RecentPayment, SubscriptionDetails } from "@/lib/billing-mappers";

/**
 * The user's subscription as Paddle has it right now, for display. Read live so an action's result shows
 * before its webhook lands. Returns null if the user never subscribed; throws if Paddle can't be reached.
 */
export async function getSubscriptionDetails(userId: string): Promise<SubscriptionDetails | null> {
  const row = await getUserSubscriptionRow(userId);
  if (!row) return null;
  const subscription = await paddleSdk.subscriptions.get(row.paddleSubscriptionId, {
    include: ["next_transaction", "recurring_transaction_details"],
  });
  return toSubscriptionDetails(subscription);
}

/** The signed-in user's latest paid transactions, newest first. */
export async function getRecentPayments(limit = 3): Promise<RecentPayment[]> {
  const { transactions } = await auth.api.paddleTransactionList({
    headers: await headers(),
    query: { perPage: limit },
  });
  return transactions.map((transaction) => ({
    id: transaction.id,
    date: transaction.billedAt ?? transaction.createdAt,
    label: paymentLabel(transaction.origin),
    amount: transaction.total,
    currencyCode: transaction.currencyCode,
    status: transaction.status,
  }));
}

/** Only pass a transaction ID from `getRecentPayments`: this reads Paddle directly, without an ownership check. */
export async function getPaymentMethod(transactionId: string): Promise<PaymentMethod | null> {
  const transaction = await paddleSdk.transactions.get(transactionId);
  return pickPaymentMethod(transaction.payments);
}
