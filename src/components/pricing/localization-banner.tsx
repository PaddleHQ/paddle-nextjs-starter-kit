"use client";

import { ArrowUpRight, ChevronDown, Globe, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useCountry } from "./country-context";

// A short list keeps the demo readable. Paddle sells in 200+ countries, so add any you need.
const COUNTRIES = [
  "US", "CA", "GB", "IE", "DE", "FR", "ES", "IT", "NL", "BE", "SE", "DK", "NO", "FI", "CH", "AT", "PL",
  "PT", "AU", "NZ", "JP", "KR", "SG", "IN", "BR", "MX", "ZA",
];

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });
const countryName = (code: string) => countryNames.of(code) ?? code;
const sortedCountries = [...COUNTRIES].sort((a, b) => countryName(a).localeCompare(countryName(b)));

/** Demo only: lets visitors preview prices for another country. Remove it in a real app. */
export function LocalizationBanner() {
  const { country, setCountry, detected } = useCountry();
  const [dismissed, setDismissed] = useState(false);
  const pathname = usePathname();

  if (dismissed || pathname !== "/") return null;

  return (
    <div className="relative border-b border-toolbar-border bg-toolbar text-toolbar-foreground">
      <div className="mx-auto flex h-12 max-w-[1160px] items-center justify-center gap-3 px-14 text-sm">
        <Globe aria-hidden className="size-4 shrink-0" />
        <span className="hidden font-medium sm:inline">Preview localized prices</span>
        <label className="relative">
          <span className="sr-only">Show prices for</span>
          <select
            value={country ?? ""}
            onChange={(event) => setCountry(event.target.value || null)}
            className={`h-8 max-w-56 cursor-pointer appearance-none truncate rounded-[8px] border border-current/25 bg-transparent pr-8 pl-3 text-sm [&>option]:bg-background [&>option]:text-foreground ${TOOLBAR_FOCUS}`}
          >
            <option value="">{detected ? `${countryName(detected)} (detected)` : "Your location"}</option>
            {sortedCountries.map((code) => (
              <option key={code} value={code}>
                {countryName(code)}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute top-2 right-2.5 size-4 opacity-70" />
        </label>
        <Link
          href="https://developer.paddle.com/build/products/offer-localized-pricing?utm_source=dx&utm_medium=paddle-nextjs-starter-kit"
          target="_blank"
          rel="noopener noreferrer"
          className={`hidden items-center gap-1 rounded-sm underline decoration-current/40 underline-offset-4 hover:decoration-current sm:flex ${TOOLBAR_FOCUS}`}
        >
          Learn more
          <ArrowUpRight aria-hidden className="size-3.5" />
        </Link>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Hide localized prices preview"
          className={`absolute right-4 flex size-8 cursor-pointer items-center justify-center rounded-[8px] opacity-80 hover:opacity-100 ${TOOLBAR_FOCUS}`}
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>
    </div>
  );
}

// The bar is ink in the light theme, so its focus ring uses the bar's own text colour.
const TOOLBAR_FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";
