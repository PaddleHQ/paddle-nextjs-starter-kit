import type { CheckoutEventsData } from "@paddle/paddle-js";
import { cn } from "cn";
import { Check } from "lucide-react";
import Link from "next/link";
import type { Interval, Tier } from "@/lib/catalog";

interface Props {
  tier: Tier;
  interval: Interval;
  /** Latest data from Paddle's checkout events. Null until the checkout has loaded. */
  checkout: CheckoutEventsData | null;
  className?: string;
}

/** Built from checkout events, so it updates as the visitor changes country, postcode or applies a discount. */
export function OrderSummary({ tier, interval, checkout, className }: Props) {
  const format = (amount: number) =>
    checkout ? new Intl.NumberFormat(undefined, { style: "currency", currency: checkout.currency_code }).format(amount) : "";
  const totals = checkout?.totals;
  const recurring = checkout?.recurring_totals;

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

      <IntervalSwitch tier={tier} interval={interval} />

      <ul className="flex flex-col gap-2 text-sm">
        {tier.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2">
            <Check aria-hidden strokeWidth={1.75} className="mt-0.5 size-4 shrink-0" />
            {feature}
          </li>
        ))}
      </ul>

      <dl className="flex flex-col gap-2 border-t border-border pt-6 text-sm" aria-live="polite">
        {totals ? (
          <>
            <Row label="Subtotal" value={format(totals.subtotal)} />
            {totals.discount > 0 && <Row label="Discount" value={`−${format(totals.discount)}`} />}
            <Row label="Tax" value={format(totals.tax)} />
            <Row label="Due today" value={format(totals.total)} strong />
            {recurring && recurring.total !== totals.total && (
              <p className="text-muted-foreground">
                Then {format(recurring.total)} per {interval}
              </p>
            )}
          </>
        ) : (
          <span className="h-24 w-full animate-pulse rounded-[8px] bg-background" aria-label="Loading totals" />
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

function IntervalSwitch({ tier, interval }: Pick<Props, "tier" | "interval">) {
  const options: { value: Interval; label: string }[] = [
    { value: "month", label: "Monthly" },
    { value: "year", label: "Yearly" },
  ];
  return (
    <nav aria-label="Billing period" className="grid grid-cols-2 rounded-[10px] border border-input p-1 text-sm">
      {options.map(({ value, label }) => (
        <Link
          key={value}
          href={`/checkout/${tier.prices[value]}`}
          replace
          aria-current={value === interval ? "page" : undefined}
          className={cn(
            "rounded-[7px] px-4 py-1.5 text-center font-medium transition-colors",
            value === interval ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
