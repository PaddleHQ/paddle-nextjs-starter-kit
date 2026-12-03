"use client";

import { useId, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { changePlan, previewPlanChange } from "@/app/dashboard/subscription/actions";
import { BillingToggle } from "@/components/pricing/pricing-controls";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { SubscriptionDetails } from "@/lib/billing-mappers";
import { findCatalogPrice, type Interval, tiers } from "@/lib/catalog";
import { formatDate, formatMoney } from "@/lib/format";
import type { PlanChangePreview } from "@/lib/plan-change";
import { canChangePlan } from "@/lib/subscription-state";
import { cn } from "@/lib/utils";

type Quote = { status: "loading" } | { status: "ready"; preview: PlanChangePreview } | { status: "error"; error: string };

const GENERIC_ERROR = "Something went wrong. Please try again.";

export function ChangePlan({ subscription }: { subscription: SubscriptionDetails }) {
  const [open, setOpen] = useState(false);
  if (!canChangePlan(subscription)) return null;
  return (
    <>
      <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
        Change plan
      </Button>
      {open && <ChangePlanDialog subscription={subscription} onClose={() => setOpen(false)} />}
    </>
  );
}

function ChangePlanDialog({ subscription, onClose }: { subscription: SubscriptionDetails; onClose: () => void }) {
  const current = findCatalogPrice(subscription.priceId);
  const [billingInterval, setBillingInterval] = useState<Interval>(current?.interval ?? "month");
  const [tierId, setTierId] = useState<string | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [changeError, setChangeError] = useState<string | null>(null);
  const [isChanging, startChange] = useTransition();
  const latestQuote = useRef(0);
  const fieldName = useId();

  const isCurrent = (id: string, interval: Interval) => current?.tier.id === id && current.interval === interval;

  function select(nextTierId: string | null, nextInterval: Interval) {
    const target = nextTierId && !isCurrent(nextTierId, nextInterval) ? nextTierId : null;
    setTierId(target);
    setBillingInterval(nextInterval);
    setChangeError(null);
    // A slow quote for an earlier choice must not overwrite the one for the latest.
    const quoteId = ++latestQuote.current;
    if (!target) return setQuote(null);
    setQuote({ status: "loading" });
    previewPlanChange({ subscriptionId: subscription.id, tierId: target, interval: nextInterval })
      .then(
        (result): Quote =>
          result.ok ? { status: "ready", preview: result.preview } : { status: "error", error: result.error },
      )
      .catch((): Quote => ({ status: "error", error: GENERIC_ERROR }))
      .then((next) => {
        if (quoteId === latestQuote.current) setQuote(next);
      });
  }

  function confirm() {
    if (!tierId) return;
    setChangeError(null);
    startChange(async () => {
      const result = await changePlan({ subscriptionId: subscription.id, tierId, interval: billingInterval });
      if (!result.ok) return setChangeError(result.error);
      toast.success("Plan changed");
      onClose();
    });
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !isChanging && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Change plan</DialogTitle>
          <DialogDescription>Choose a plan to see what you&apos;ll pay before you confirm.</DialogDescription>
        </DialogHeader>

        {/* A disabled fieldset also disables the toggle's buttons while the change is being made. */}
        <fieldset disabled={isChanging} className="disabled:opacity-60">
          <BillingToggle value={billingInterval} onChange={(interval) => select(tierId, interval)} />
        </fieldset>

        <fieldset disabled={isChanging} className="flex flex-col gap-2">
          <legend className="sr-only">Plan</legend>
          {tiers.map((tier) => {
            const isCurrentPlan = isCurrent(tier.id, billingInterval);
            return (
              <label
                key={tier.id}
                className={cn(
                  "flex items-start gap-3 rounded-[10px] border border-input p-4 has-checked:border-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground",
                  isCurrentPlan ? "opacity-60" : "cursor-pointer",
                )}
              >
                <input
                  type="radio"
                  name={`${fieldName}-tier`}
                  className="mt-1 accent-foreground outline-none"
                  checked={tierId === tier.id}
                  disabled={isCurrentPlan}
                  onChange={() => select(tier.id, billingInterval)}
                />
                <span className="flex flex-1 flex-col gap-1">
                  <span className="flex items-center justify-between gap-2 font-medium">
                    {tier.name}
                    {isCurrentPlan && <span className="text-xs font-normal text-muted-foreground">Current plan</span>}
                  </span>
                  <span className="text-sm text-muted-foreground">{tier.description}</span>
                </span>
              </label>
            );
          })}
        </fieldset>

        <div aria-live="polite" className="min-h-24 text-sm">
          {quote ? (
            <QuoteSummary quote={quote} restartsBilling={current !== null && billingInterval !== current.interval} />
          ) : (
            <p className="text-muted-foreground">Your plan changes as soon as you confirm.</p>
          )}
        </div>

        {changeError && (
          <p role="alert" className="text-sm text-destructive">
            {changeError}
          </p>
        )}

        <DialogFooter>
          <Button size="sm" variant="secondary" disabled={isChanging} onClick={onClose}>
            Go back
          </Button>
          <Button size="sm" disabled={quote?.status !== "ready" || isChanging} onClick={confirm}>
            {isChanging ? "Changing plan…" : "Confirm change"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function QuoteSummary({ quote, restartsBilling }: { quote: Quote; restartsBilling: boolean }) {
  if (quote.status === "loading") return <p className="text-muted-foreground">Working out what you&apos;ll pay…</p>;
  if (quote.status === "error") return <p className="text-destructive">{quote.error}</p>;

  const { currencyCode, immediate, next } = quote.preview;
  const isCredit = immediate?.action === "credit";
  return (
    <div className="flex flex-col gap-3">
      <dl className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-4">
          <dt>{isCredit ? "Credit to your balance" : "Due today"}</dt>
          <dd className="font-display text-2xl leading-none font-medium tracking-[-0.02em]">
            {formatMoney(immediate?.amount ?? "0", currencyCode)}
          </dd>
        </div>
        {next && (
          <div className="flex items-baseline justify-between gap-4 text-muted-foreground">
            <dt>{next.billedAt ? `Next payment on ${formatDate(next.billedAt)}` : "Next payment"}</dt>
            <dd>{formatMoney(next.amount, currencyCode)}</dd>
          </div>
        )}
      </dl>
      <p className="text-muted-foreground">
        Your plan changes as soon as you confirm.
        {isCredit && " Your credit comes off your upcoming payments."}
        {restartsBilling && " Your billing period restarts today."}
      </p>
    </div>
  );
}
