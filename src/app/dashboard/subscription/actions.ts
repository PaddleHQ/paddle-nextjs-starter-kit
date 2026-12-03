"use server";

import { refresh } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { actionErrorMessage } from "@/lib/action-error";
import { auth } from "@/lib/auth";
import { requireSession } from "@/lib/session";

export type ActionResult = { ok: true } | { ok: false; error: string };

const subscriptionId = z.string().startsWith("sub_");
const transactionId = z.string().startsWith("txn_");
const SUBSCRIPTION_NOT_FOUND = "We couldn't find that subscription";

// The plugin checks the subscription belongs to the session user; a success means Paddle made the change.
async function runSubscriptionAction(
  id: unknown,
  call: (subscriptionId: string, requestHeaders: Headers) => Promise<unknown>,
): Promise<ActionResult> {
  const parsed = subscriptionId.safeParse(id);
  if (!parsed.success) return { ok: false, error: SUBSCRIPTION_NOT_FOUND };
  await requireSession();
  try {
    await call(parsed.data, await headers());
  } catch (error) {
    console.error("Subscription action failed", error);
    return { ok: false, error: actionErrorMessage(error, SUBSCRIPTION_NOT_FOUND) };
  }
  // The page reads the subscription live from Paddle, so refreshing shows the change before its webhook lands.
  refresh();
  return { ok: true };
}

export async function pauseSubscription(id: string): Promise<ActionResult> {
  return runSubscriptionAction(id, (subscriptionId, headers) =>
    auth.api.paddleSubscriptionPause({ headers, body: { subscriptionId, effectiveFrom: "next_billing_period" } }),
  );
}

export async function resumeSubscription(id: string): Promise<ActionResult> {
  return runSubscriptionAction(id, (subscriptionId, headers) =>
    auth.api.paddleSubscriptionResume({ headers, body: { subscriptionId } }),
  );
}

export async function cancelSubscription(
  id: string,
  effectiveFrom: "next_billing_period" | "immediately",
): Promise<ActionResult> {
  const when = z.enum(["next_billing_period", "immediately"]).safeParse(effectiveFrom);
  if (!when.success) return { ok: false, error: "Something went wrong. Please try again." };
  return runSubscriptionAction(id, (subscriptionId, headers) =>
    auth.api.paddleSubscriptionCancel({ headers, body: { subscriptionId, effectiveFrom: when.data } }),
  );
}

export async function undoScheduledChange(id: string): Promise<ActionResult> {
  return runSubscriptionAction(id, (subscriptionId, headers) =>
    auth.api.paddleSubscriptionRestore({ headers, body: { subscriptionId } }),
  );
}

export async function getInvoiceUrl(id: string): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const notFound = "We couldn't find that invoice";
  const parsed = transactionId.safeParse(id);
  if (!parsed.success) return { ok: false, error: notFound };
  await requireSession();
  try {
    const { url } = await auth.api.paddleTransactionInvoice({
      headers: await headers(),
      body: { transactionId: parsed.data, disposition: "attachment" },
    });
    return { ok: true, url };
  } catch (error) {
    console.error("Invoice lookup failed", error);
    return { ok: false, error: actionErrorMessage(error, notFound) };
  }
}
