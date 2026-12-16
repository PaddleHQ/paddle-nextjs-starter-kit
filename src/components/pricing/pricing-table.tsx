"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePaddle } from "@/components/paddle/use-paddle";
import type { Interval, Tier } from "@/lib/catalog";
import { useCountry } from "./country-context";
import { BillingToggle } from "./pricing-controls";
import { TierCard } from "./tier-card";
import { usePricePreview, type LocalisedPrice } from "./use-price-preview";

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });
// Names that read as "for the United Kingdom". Extend if you add countries to the banner.
const NEEDS_THE = new Set(["GB", "US", "NL", "AE", "PH"]);
const countryPhrase = (code: string) => `${NEEDS_THE.has(code) ? "the " : ""}${countryNames.of(code) ?? code}`;

interface Props {
  tiers: Tier[];
  /** The page's h1. The intro and billing toggle sit beside it, so the hero is laid out here. */
  heading: ReactNode;
  intro: ReactNode;
}

export function PricingTable({ tiers, heading, intro }: Props) {
  const [interval, setInterval] = useState<Interval>("month");
  const { country, setDetected } = useCountry();
  const paddleState = usePaddle();
  const preview = usePricePreview(
    paddleState,
    tiers.flatMap((tier) => [tier.prices.month, tier.prices.year]),
    country,
  );

  const detected = preview.status === "ready" && !country ? preview.countryCode : null;
  useEffect(() => {
    if (detected) setDetected(detected);
  }, [detected, setDetected]);

  const priceFor = (priceId: string): LocalisedPrice | "loading" | "error" => {
    if (preview.status !== "ready") return preview.status;
    return preview.prices[priceId] ?? "error";
  };
  const ready = preview.status === "ready" ? preview : null;

  return (
    <>
      <section className="flex flex-wrap items-end justify-between gap-x-16 gap-y-8 pt-[88px] pb-14">
        {/* The headline takes the full row so it stays on two lines. Under it, the intro lines up with the headline's
            left edge and the billing row with the plans' right edge. */}
        <div className="basis-full">{heading}</div>
        <div className="flex-[0_1_520px] text-[19px] leading-[1.45] text-muted-foreground">{intro}</div>
        <div className="flex flex-wrap items-center gap-4">
          {/* The note arrives with Paddle's prices. Before the toggle, it grows into empty space instead of moving it. */}
          <p className="min-h-5 text-sm text-muted-foreground">{yearlyNote(tiers, priceFor)}</p>
          <BillingToggle value={interval} onChange={setInterval} />
        </div>
      </section>

      <section
        aria-label="Plans"
        style={{ "--plans": tiers.length } as React.CSSProperties}
        className="grid grid-cols-1 divide-y divide-border border-x border-t border-border md:grid-cols-[repeat(var(--plans),minmax(0,1fr))] md:divide-x md:divide-y-0"
      >
        {tiers.map((tier) => (
          <TierCard
            key={tier.id}
            tier={tier}
            interval={interval}
            price={priceFor(tier.prices[interval])}
            currencyCode={ready?.currencyCode ?? null}
          />
        ))}
      </section>

      <div className="border-t border-border py-6 text-sm text-muted-foreground">
        <p>
          {ready?.countryCode
            ? `Prices in ${ready.currencyCode} for ${countryPhrase(ready.countryCode)}.`
            : "Prices in your local currency."}{" "}
          Tax is included where it applies.
        </p>
      </div>
    </>
  );
}

const MONTH_WORDS = ["", "one", "two", "three", "four", "five", "six"];

/** "Pay yearly and get two months free." when every plan saves the same whole months, else the best saving. */
function yearlyNote(tiers: Tier[], priceFor: (priceId: string) => LocalisedPrice | "loading" | "error"): string {
  const monthsFree: number[] = [];
  for (const tier of tiers) {
    const month = priceFor(tier.prices.month);
    const year = priceFor(tier.prices.year);
    if (typeof month === "string" || typeof year === "string" || month.totalMinor <= 0) return "";
    monthsFree.push(Math.round((12 - year.totalMinor / month.totalMinor) * 100) / 100);
  }
  const fewest = Math.min(...monthsFree);
  if (monthsFree.every((months) => months === fewest) && Number.isInteger(fewest) && MONTH_WORDS[fewest]) {
    return fewest === 1 ? "Pay yearly and get a month free." : `Pay yearly and get ${MONTH_WORDS[fewest]} months free.`;
  }
  const bestSaving = Math.max(...monthsFree.map((months) => Math.round((months / 12) * 100)));
  return bestSaving > 0 ? `Pay yearly and save up to ${bestSaving}%.` : "";
}
