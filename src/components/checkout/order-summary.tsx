import type { CheckoutEventsData } from "@paddle/paddle-js";
import { cn } from "cn";
import { Check } from "lucide-react";
import { FOCUS_RING } from "@/components/site/focus-ring";
import type { Interval, Tier } from "@/lib/catalog";
import type { YearlySaving } from "./use-yearly-saving";

interface Props {
  tier: Tier;
  /** The billing period the visitor picked. It can run ahead of `checkout` while Paddle swaps the price. */
  interval: Interval;
  /** Latest data from Paddle's checkout events. Null until the checkout has loaded. */
  checkout: CheckoutEventsData | null;
  saving: YearlySaving;
  onIntervalChange: (interval: Interval) => void;
  className?: string;
}

/** Built from checkout events, so it updates as the visitor changes country, postcode or applies a discount. */
export function OrderSummary({ tier, interval, checkout, saving, onIntervalChange, className }: Props) {
  const format = (amount: number) =>
    checkout ? new Intl.NumberFormat(undefined, { style: "currency", currency: checkout.currency_code }).format(amount) : "";
  const totals = checkout?.totals;
  const recurring = checkout?.recurring_totals;
  // The totals describe the price Paddle last confirmed, which trails `interval` for a moment after a switch.
  const billed = checkout?.items[0]?.price_id === tier.prices.year ? "year" : "month";
  const switching = checkout !== null && tier.prices[interval] !== checkout.items[0]?.price_id;

  return (
    <aside
      className={cn(
        "relative flex flex-col gap-6 rounded-[10px] bg-muted p-6",
        className,
      )}
    >
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">You’re subscribing to</p>
        <h1 className="text-2xl font-medium">Aero Edit {tier.name}</h1>
      </header>

      <div className="flex flex-col gap-3">
        <IntervalSwitch interval={interval} onChange={onIntervalChange} disabled={!checkout} />
        <YearlyUpsell interval={interval} saving={saving} onSwitch={() => onIntervalChange("year")} />
      </div>

      <ul className="flex flex-col gap-2 text-sm">
        {tier.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2">
            <Check aria-hidden strokeWidth={1.75} className="mt-0.5 size-4 shrink-0" />
            {feature}
          </li>
        ))}
      </ul>

      <dl
        aria-live="polite"
        aria-busy={switching}
        className={cn(
          "flex flex-col gap-2 border-t border-border pt-6 text-sm tabular-nums transition-opacity duration-150",
          // The old totals stay in place, dimmed, until Paddle sends the new ones.
          switching && "opacity-50",
        )}
      >
        {totals ? (
          <>
            <Row label="Subtotal" value={format(totals.subtotal)} />
            {totals.discount > 0 && <Row label="Discount" value={`−${format(totals.discount)}`} />}
            <Row label="Tax" value={format(totals.tax)} />
            <Row label="Due today" value={format(totals.total)} strong />
            {recurring && recurring.total !== totals.total && (
              <p className="text-muted-foreground">
                Then {format(recurring.total)} per {billed}
              </p>
            )}
          </>
        ) : (
          // As tall as the three rows that replace it.
          <span className="h-22 w-full animate-pulse rounded-[8px] bg-skeleton" aria-label="Loading totals" />
        )}
      </dl>
    </aside>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn("flex justify-between gap-4", strong && "pt-2 text-base font-medium")}>
      <dt className={strong ? undefined : "text-muted-foreground"}>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

const INTERVALS: { value: Interval; label: string }[] = [
  { value: "month", label: "Monthly" },
  { value: "year", label: "Yearly" },
];

function IntervalSwitch({
  interval,
  onChange,
  disabled,
}: {
  interval: Interval;
  onChange: (interval: Interval) => void;
  disabled: boolean;
}) {
  return (
    <div role="group" aria-label="Billing period" className="grid grid-cols-2 rounded-[10px] border border-input p-1 text-sm">
      {INTERVALS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={value === interval}
          // Paddle can only swap the price once its checkout is open.
          disabled={disabled}
          onClick={() => onChange(value)}
          className={cn(
            "cursor-pointer rounded-[7px] px-4 py-1.5 text-center font-medium transition-colors disabled:cursor-default",
            FOCUS_RING,
            value === interval ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function YearlyUpsell({ interval, saving, onSwitch }: { interval: Interval; saving: YearlySaving; onSwitch: () => void }) {
  if (saving.status === "none") return null;
  // One line is reserved while the saving loads, and both messages share a grid cell, so nothing below moves when the
  // saving arrives or the billing period changes.
  return (
    <div className="grid min-h-5 text-sm">
      {saving.status === "ready" && (
        <>
          <p
            aria-hidden={interval !== "month"}
            className={cn(
              "col-start-1 row-start-1 flex flex-wrap justify-between gap-x-4",
              interval !== "month" && "invisible",
            )}
          >
            <span className="font-medium">Save {saving.amount} a year</span>
            <button
              type="button"
              onClick={onSwitch}
              // The pseudo-element makes the tap target taller than the line of text.
              className={cn("relative cursor-pointer rounded-[4px] underline underline-offset-4 after:absolute after:-inset-2", FOCUS_RING)}
            >
              Switch to yearly
            </button>
          </p>
          <p
            aria-hidden={interval !== "year"}
            className={cn("col-start-1 row-start-1 text-muted-foreground", interval !== "year" && "invisible")}
          >
            You’re saving {saving.amount} a year
          </p>
        </>
      )}
    </div>
  );
}
