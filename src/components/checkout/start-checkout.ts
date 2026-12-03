import { authClient } from "@/lib/auth-client";
import type { Interval, Tier } from "@/lib/catalog";

export type StartCheckoutResult =
  | { transactionId: string }
  | { signedOut: true }
  | { error: string; link?: { href: string; label: string } };

const GENERIC_ERROR = "We couldn't start checkout. Please try again";

/**
 * Creates the transaction through the Paddle Better Auth plugin rather than the Paddle API directly. The plugin
 * links a Paddle customer to the user first, which is how its webhooks know whose subscription it is.
 */
export async function startCheckout(tier: Tier, interval: Interval): Promise<StartCheckoutResult> {
  try {
    const { data, error } = await authClient.paddle.checkout({
      plan: tier.id,
      annual: interval === "year",
      // The plugin's default is a redirect to `checkoutPage`. This page opens the transaction itself.
      disableRedirect: true,
    });
    if (data) return { transactionId: data.transactionId };

    if (error.status === 401) return { signedOut: true };
    if (error.code === "ALREADY_SUBSCRIBED") {
      return {
        error: "You already have a subscription. Change your plan from your dashboard instead",
        link: { href: "/dashboard", label: "Go to your dashboard" },
      };
    }
    // Paddle already has a customer for this email and the plugin won't hand it to an unverified address.
    if (error.code === "EMAIL_VERIFICATION_REQUIRED" || error.code === "CUSTOMER_HELD_BY_ANOTHER_USER") {
      return { error: "This email address already has a billing account we couldn't link. Contact support to continue" };
    }
    console.error("Paddle checkout failed", error);
    return { error: GENERIC_ERROR };
  } catch (error) {
    console.error("Paddle checkout failed", error);
    return { error: GENERIC_ERROR };
  }
}
