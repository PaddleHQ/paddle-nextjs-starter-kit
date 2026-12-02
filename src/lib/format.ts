// Paddle's zero-decimal currencies. Intl's own exponents differ for some (HUF, COP), so they can't be trusted here.
const ZERO_DECIMAL_CURRENCIES = new Set(["JPY", "KRW", "CLP", "VND"]);

// Paddle sends amounts as strings in the currency's minor unit, so 1000 is $10.00 but ¥1,000.
export function formatMoney(minorUnits: string, currencyCode: string): string {
  const decimals = ZERO_DECIMAL_CURRENCIES.has(currencyCode) ? 0 : 2;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Number(minorUnits) / 10 ** decimals);
}

// UTC so the server and the browser render the same day for Paddle's UTC timestamps.
const dateFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

export function formatBillingCycle(cycle: { interval: "day" | "week" | "month" | "year"; frequency: number }): string {
  return cycle.frequency === 1 ? `/${cycle.interval}` : `every ${cycle.frequency} ${cycle.interval}s`;
}
