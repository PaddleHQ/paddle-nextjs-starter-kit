"use client";

import { useState } from "react";
import { usePaddle } from "@/components/paddle/use-paddle";
import type { Interval, Tier } from "@/lib/catalog";
import { BillingToggle, CountrySelect } from "./pricing-controls";
import { TierCard } from "./tier-card";
import { usePricePreview, type LocalisedPrice } from "./use-price-preview";

export function PricingTable({ tiers }: { tiers: Tier[] }) {
  const [interval, setInterval] = useState<Interval>("month");
  const [countryCode, setCountryCode] = useState<string | null>(null);
  const paddleState = usePaddle();
  const preview = usePricePreview(
    paddleState,
    tiers.flatMap((tier) => [tier.prices.month, tier.prices.year]),
    countryCode,
  );

  const priceFor = (priceId: string): LocalisedPrice | "loading" | "error" => {
    if (preview.status !== "ready") return preview.status;
    return preview.prices[priceId] ?? "error";
  };
  const savings = new Map(
    tiers.map((tier) => [tier.id, yearlySaving(priceFor(tier.prices.month), priceFor(tier.prices.year))]),
  );
  const maxSaving = Math.max(0, ...savings.values());

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-8">
        <BillingToggle value={interval} onChange={setInterval} maxSaving={maxSaving} />
        <CountrySelect
          value={countryCode}
          detected={preview.status === "ready" && !countryCode ? preview.countryCode : null}
          onChange={setCountryCode}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {tiers.map((tier) => (
          <TierCard
            key={tier.id}
            tier={tier}
            interval={interval}
            price={priceFor(tier.prices[interval])}
            yearlySaving={savings.get(tier.id) ?? 0}
          />
        ))}
      </div>
    </div>
  );
}

function yearlySaving(month: LocalisedPrice | string, year: LocalisedPrice | string): number {
  if (typeof month === "string" || typeof year === "string" || month.subtotalMinor <= 0) return 0;
  return Math.max(0, Math.round((1 - year.subtotalMinor / (month.subtotalMinor * 12)) * 100));
}
