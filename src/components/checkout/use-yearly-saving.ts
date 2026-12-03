"use client";

import type { CheckoutEventsData } from "@paddle/paddle-js";
import type { PaddleState } from "@/components/paddle/use-paddle";
import { formatMinor } from "@/components/pricing/format-money";
import { usePricePreview, type PricePreviewState } from "@/components/pricing/use-price-preview";
import type { Tier } from "@/lib/catalog";

export type YearlySaving = { status: "loading" } | { status: "none" } | { status: "ready"; amount: string };

const WAITING: PaddleState = { status: "loading" };

/** What twelve monthly payments cost over one yearly payment, for the country and currency the checkout is charging. */
export function useYearlySaving(paddleState: PaddleState, tier: Tier, checkout: CheckoutEventsData | null): YearlySaving {
  // Waits for the checkout, so the saving is never shown in a different currency from the totals under it.
  const preview = usePricePreview(
    checkout ? paddleState : WAITING,
    [tier.prices.month, tier.prices.year],
    checkout?.customer?.address?.country_code ?? null,
  );
  return yearlySaving(preview, tier, checkout?.currency_code ?? null);
}

export function yearlySaving(preview: PricePreviewState, tier: Tier, currencyCode: string | null): YearlySaving {
  if (preview.status === "loading") return { status: "loading" };
  if (preview.status === "error" || preview.currencyCode !== currencyCode) return { status: "none" };
  const month = preview.prices[tier.prices.month];
  const year = preview.prices[tier.prices.year];
  if (!month || !year) return { status: "none" };
  const saved = month.totalMinor * 12 - year.totalMinor;
  return saved > 0 ? { status: "ready", amount: formatMinor(saved, preview.currencyCode) } : { status: "none" };
}
