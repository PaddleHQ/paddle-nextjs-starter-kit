export async function register() {
  if (process.env.NODE_ENV !== "development" || process.env.NEXT_RUNTIME !== "nodejs") return;
  try {
    const { checkCatalogPrices } = await import("@/lib/catalog-check");
    // Not awaited: the dev server shouldn't wait on Paddle before it starts serving.
    void checkCatalogPrices();
  } catch {
    // An invalid src/catalog.ts or .env.local already fails every page load with the reason.
  }
}
