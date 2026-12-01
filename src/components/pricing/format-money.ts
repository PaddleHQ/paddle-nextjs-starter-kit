/** Formats an amount in the currency's smallest unit, e.g. 667 GBP → "£6.67". Uses the currency's own decimals. */
export function formatMinor(minor: number, currencyCode: string): string {
  const format = new Intl.NumberFormat(undefined, { style: "currency", currency: currencyCode });
  const digits = format.resolvedOptions().maximumFractionDigits ?? 2;
  return wholeAmount(format.format(Math.round(minor) / 10 ** digits));
}

/** Whole amounts read better in a price: "£24" rather than "£24.00". */
export function wholeAmount(formatted: string): string {
  return formatted.replace(/[.,]00(?=\D*$)/, "");
}
