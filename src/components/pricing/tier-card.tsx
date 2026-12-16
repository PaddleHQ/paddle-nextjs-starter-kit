import { cn } from "cn";
import { Check } from "lucide-react";
import Link from "next/link";
import type { Interval, Tier } from "@/lib/catalog";
import { formatMinor, wholeAmount } from "./format-money";
import type { LocalisedPrice } from "./use-price-preview";

interface Props {
  tier: Tier;
  interval: Interval;
  price: LocalisedPrice | "loading" | "error";
  currencyCode: string | null;
}

/** One column of the plans ledger. */
export function TierCard({ tier, interval, price, currencyCode }: Props) {
  return (
    <article className={cn("relative flex flex-col px-8 pt-10 pb-12", tier.featured && "z-10 bg-muted shadow-lg")}>
      {tier.featured && <span aria-hidden className="absolute inset-x-0 -top-px h-0.5 bg-foreground" />}
      <header className="flex items-start justify-between gap-3">
        <h2 className="text-[22px] leading-tight font-semibold">{tier.name}</h2>
        {tier.featured && (
          <span className="rounded-[6px] bg-foreground px-2 py-1 text-xs leading-none font-medium text-background">
            Most popular
          </span>
        )}
      </header>
      <p className="mt-2 text-base leading-normal text-muted-foreground">{tier.description}</p>

      <PriceAmount price={price} interval={interval} currencyCode={currencyCode} />

      <Link
        href={`/checkout/${tier.prices[interval]}`}
        className={cn(
          "mt-8 flex h-12 items-center justify-center rounded-[10px] text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
          tier.featured
            ? "bg-primary text-primary-foreground hover:opacity-90"
            : "border border-input text-foreground hover:bg-muted",
        )}
      >
        Choose {tier.name}
      </Link>

      <ul className="mt-8 flex flex-col gap-3 text-[15px]">
        {tier.features.map((feature) => (
          <li key={feature} className="flex items-start gap-3">
            <Check aria-hidden strokeWidth={1.75} className="mt-0.5 size-4 shrink-0" />
            {feature}
          </li>
        ))}
      </ul>
    </article>
  );
}

function PriceAmount({ price, interval, currencyCode }: Pick<Props, "price" | "interval" | "currencyCode">) {
  if (price === "loading") {
    return (
      <div className="mt-8 flex flex-col gap-3" aria-busy="true" aria-label="Loading price">
        <span className="h-[68px] w-32 animate-pulse rounded-[8px] bg-skeleton" />
        <span className="h-5 w-40 animate-pulse rounded-[6px] bg-skeleton" />
      </div>
    );
  }
  if (price === "error") {
    return (
      <div className="mt-8 flex h-[100px] items-center text-sm text-muted-foreground">Price unavailable right now</div>
    );
  }

  return (
    <div className="mt-8 flex flex-col gap-3">
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="font-display text-[68px] leading-none font-medium tracking-[-0.03em]">
          {wholeAmount(price.total)}
        </span>
        <span className="text-base text-muted-foreground">/{interval}</span>
      </p>
      <p className="text-sm text-muted-foreground">{taxLine(price, interval, currencyCode)}</p>
    </div>
  );
}

function taxLine(price: LocalisedPrice, interval: Interval, currencyCode: string | null): string {
  if (interval === "year" && currencyCode) {
    const perMonth = formatMinor(price.totalMinor / 12, currencyCode);
    return price.taxMinor > 0
      ? `${perMonth} a month, includes ${formatMinor(price.taxMinor / 12, currencyCode)} tax`
      : `${perMonth} a month, tax calculated at checkout`;
  }
  return price.tax ? `Includes ${price.tax} tax` : "Tax calculated at checkout";
}
