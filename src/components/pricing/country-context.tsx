"use client";

import { createContext, use, useState, type ReactNode } from "react";

interface CountryState {
  /** Country picked in the banner. Null lets Paddle detect it from the visitor's IP address. */
  country: string | null;
  setCountry: (country: string | null) => void;
  /** Country Paddle detected, reported back by the pricing table so the banner can show it. */
  detected: string | null;
  setDetected: (country: string | null) => void;
}

const CountryContext = createContext<CountryState | null>(null);

// The banner sits above the header, outside the pricing table, so the two share the country through context.
export function CountryProvider({ children }: { children: ReactNode }) {
  const [country, setCountry] = useState<string | null>(null);
  const [detected, setDetected] = useState<string | null>(null);
  return <CountryContext value={{ country, setCountry, detected, setDetected }}>{children}</CountryContext>;
}

export function useCountry(): CountryState {
  const state = use(CountryContext);
  if (!state) throw new Error("useCountry must be used inside <CountryProvider>");
  return state;
}
