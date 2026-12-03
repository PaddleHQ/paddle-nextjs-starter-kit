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

const OVERLAY_SETTINGS: CheckoutSettings = { displayMode: "overlay", variant: "one-page" };

type Mode = "inline" | "overlay";

export function InlineCheckout({ tier, interval }: { tier: Tier; interval: Interval }) {
  const paddleState = usePaddle();
  const router = useRouter();
  const priceId = tier.prices[interval];
  const [transaction, setTransaction] = useState<Exclude<StartCheckoutResult, { signedOut: true }> | null>(null);
  const [checkout, setCheckout] = useState<CheckoutEventsData | null>(null);
  const [mode, setMode] = useState<Mode>("inline");
  const requested = useRef(false);
  const overlayLoaded = useRef(false);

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
        ...(mode === "inline" ? INLINE_SETTINGS : OVERLAY_SETTINGS),
        // Matches the site's theme: the footer toggle's choice, or the system setting.
        theme: resolvedTheme(),
        // The success page looks this transaction up before it says the payment went through.
        successUrl: new URL(`/checkout/success?transaction=${transaction.transactionId}`, window.location.origin).href,
      },
    });
    return () => paddle.Checkout.close();
  }, [paddleState, transaction, mode]);

  useCheckoutEvents((event) => {
    // Switching to the overlay closes the inline checkout first, which also fires "closed". Only a close after the
    // overlay has loaded means the visitor dismissed it, so put the same checkout back inline.
    if (event.name === CheckoutEventNames.CHECKOUT_LOADED && mode === "overlay") overlayLoaded.current = true;
    if (event.name === CheckoutEventNames.CHECKOUT_CLOSED) {
      if (mode === "overlay" && overlayLoaded.current) {
        overlayLoaded.current = false;
        setMode("inline");
      }
      return;
    }
    if (event.data?.transaction_id && transaction && "transactionId" in transaction) {
      if (event.data.transaction_id === transaction.transactionId) setCheckout(event.data);
    }
  });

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
        {!error && !checkout && mode === "inline" && <FrameSkeleton />}
        {mode === "overlay" && (
          <div className="flex flex-col items-start gap-3 p-2">
            <p className="font-medium">Checkout is open in a pop-up</p>
            <button type="button" onClick={() => setMode("inline")} className="text-sm underline underline-offset-4">
              Show it on this page instead
            </button>
          </div>
        )}
        {/* Always mounted: Paddle looks the container up by class name when it opens inline. */}
        <div className={FRAME_CLASS} hidden={mode !== "inline"} />
        {!error && mode === "inline" && (
          <p className="text-sm text-muted-foreground">
            Prefer a pop-up?{" "}
            <button
              type="button"
              onClick={() => setMode("overlay")}
              disabled={!checkout}
              className="cursor-pointer underline underline-offset-4 disabled:cursor-default disabled:opacity-50"
            >
              Open this checkout as an overlay
            </button>
          </p>
        )}
      </section>
      <OrderSummary tier={tier} interval={interval} checkout={checkout} className="order-1 lg:sticky lg:top-24 lg:order-2" />
    </div>
  );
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
