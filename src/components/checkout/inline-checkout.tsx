"use client";

import { CheckoutEventNames, type CheckoutEventsData, type CheckoutOpenOptions } from "@paddle/paddle-js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCheckoutEvents, usePaddle } from "@/components/paddle/use-paddle";
import { resolvedTheme } from "@/components/site/theme";
import type { Interval, Tier } from "@/lib/catalog";
import { OrderSummary } from "./order-summary";
import { startCheckout, type StartCheckoutResult } from "./start-checkout";
import { useYearlySaving } from "./use-yearly-saving";

const FRAME_CLASS = "paddle-checkout-frame";

type CheckoutSettings = NonNullable<CheckoutOpenOptions["settings"]>;

// Paddle renders the payment form inside FRAME_CLASS; the order summary next to it is ours.
const INLINE_SETTINGS: CheckoutSettings = {
  displayMode: "inline",
  variant: "one-page",
  frameTarget: FRAME_CLASS,
  frameInitialHeight: 450,
  // min-width: the form reflows cleanly down to about 270px, and a 320px phone leaves it 288px.
  // color-scheme: Paddle's page declares none. If the frame inherits `dark` from our theme toggle, the browser paints
  // a white backdrop behind it, and Paddle.js only resets this when the system itself is dark.
  frameStyle: "width: 100%; min-width: 280px; background-color: transparent; border: none; color-scheme: light;",
};

export function InlineCheckout({ tier, interval }: { tier: Tier; interval: Interval }) {
  const paddleState = usePaddle();
  const router = useRouter();
  const priceId = tier.prices[interval];
  const [transaction, setTransaction] = useState<Exclude<StartCheckoutResult, { signedOut: true }> | null>(null);
  const [checkout, setCheckout] = useState<CheckoutEventsData | null>(null);
  // The visitor's choice, shown straight away. Paddle confirms it through `checkout` a moment later.
  const [selected, setSelected] = useState(interval);
  const saving = useYearlySaving(paddleState, tier, checkout);
  const requested = useRef(false);

  // A ref rather than effect cleanup, so React's dev double-run doesn't create a second transaction.
  useEffect(() => {
    if (paddleState.status !== "ready" || requested.current) return;
    requested.current = true;
    startCheckout(tier, interval).then((result) => {
      // proxy.ts and the page already checked the session, so this is one that expired while the page was open.
      if ("signedOut" in result) router.replace(`/signup?${new URLSearchParams({ callbackURL: `/checkout/${priceId}` })}`);
      else setTransaction(result);
    });
  }, [paddleState.status, tier, interval, priceId, router]);

  useEffect(() => {
    if (paddleState.status !== "ready" || !transaction || "error" in transaction) return;
    const { paddle } = paddleState;
    paddle.Checkout.open({
      // The transaction already carries the user's Paddle customer, so there's no email to pass.
      transactionId: transaction.transactionId,
      settings: {
        ...INLINE_SETTINGS,
        // Matches the site's theme: the footer toggle's choice, or the system setting.
        theme: resolvedTheme(),
        // The success page looks this transaction up before it says the payment went through.
        successUrl: new URL(`/checkout/success?transaction=${transaction.transactionId}`, window.location.origin).href,
      },
    });
    return () => paddle.Checkout.close();
  }, [paddleState, transaction]);

  useCheckoutEvents((event) => {
    // Paddle refused the last change, so show the billing period it is still charging.
    if (event.name === CheckoutEventNames.CHECKOUT_ERROR && checkout) setSelected(intervalOf(tier, checkout) ?? selected);
    if (event.name === CheckoutEventNames.CHECKOUT_CLOSED || !event.data) return;
    if (!transaction || "error" in transaction || event.data.transaction_id !== transaction.transactionId) return;
    setCheckout(event.data);
    // Keeps the address on the price being bought, so a refresh opens the same billing period. Next.js treats a
    // history call as a URL update, not a navigation, so the open checkout stays as it is.
    const billed = intervalOf(tier, event.data);
    const path = billed && `/checkout/${tier.prices[billed]}`;
    if (path && window.location.pathname !== path) window.history.replaceState(null, "", path);
  });

  // Swaps the price on the open checkout. A link to the other price's page would start a new transaction and reload
  // Paddle's frame.
  function switchInterval(next: Interval) {
    if (paddleState.status !== "ready" || !checkout || next === selected) return;
    setSelected(next);
    paddleState.paddle.Checkout.updateItems([{ priceId: tier.prices[next], quantity: 1 }]);
  }

  let error: { error: string; link?: { href: string; label: string } } | null = null;
  if (paddleState.status === "error") error = { error: "Checkout couldn't load. Check your connection and refresh the page" };
  else if (transaction && "error" in transaction) error = transaction;

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      {/* No card around the form on phones: its border and padding would leave Paddle's frame too little room. */}
      <section
        aria-label="Payment"
        className="order-2 flex flex-col gap-4 sm:rounded-[10px] sm:border sm:border-border sm:p-4 md:p-6 lg:order-1"
      >
        {error && (
          <div role="alert" className="flex flex-col items-start gap-3 p-2 text-sm">
            <p className="text-destructive">{error.error}</p>
            {error.link && (
              <Link href={error.link.href} className="underline underline-offset-4">
                {error.link.label}
              </Link>
            )}
          </div>
        )}
        {!error && !checkout && <FrameSkeleton />}
        {/* Always mounted: Paddle looks the container up by class name when it opens. */}
        <div className={FRAME_CLASS} />
      </section>
      <OrderSummary
        tier={tier}
        interval={selected}
        checkout={checkout}
        saving={saving}
        onIntervalChange={switchInterval}
        className="order-1 lg:sticky lg:top-24 lg:order-2"
      />
    </div>
  );
}

/** The billing period of the price in the checkout, or null if it holds a price from another plan. */
function intervalOf(tier: Tier, checkout: CheckoutEventsData): Interval | null {
  const priceId = checkout.items[0]?.price_id;
  if (priceId === tier.prices.month) return "month";
  return priceId === tier.prices.year ? "year" : null;
}

function FrameSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading checkout" className="flex flex-col gap-4">
      {[0, 1, 2].map((row) => (
        <span key={row} className="h-12 w-full animate-pulse rounded-[8px] bg-skeleton" />
      ))}
    </div>
  );
}
