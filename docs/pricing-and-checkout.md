# Pricing and checkout

## Plans come from the catalog config

`pnpm seed` creates the plans defined in [`scripts/seed.mts`](../scripts/seed.mts) as products and prices in your Paddle account. It then writes their IDs to `src/catalog/catalog.json`. The app reads plans only from that file, through [`src/lib/catalog.ts`](../src/lib/catalog.ts).

- To change plans, edit `TIERS` in `scripts/seed.mts` and run `pnpm seed` again. It reuses matching products and prices. A changed USD amount creates a new price, so existing subscribers keep their current price.
- Each plan has fixed GBP and EUR prices for the countries in `LOCAL_MARKETS`, so UK and eurozone visitors see local prices even when automatic currency conversion is off. Everyone else sees USD, or a converted amount if your Paddle account has conversion on. Changing a GBP or EUR amount updates the existing price.
- Prices use Paddle's `location` tax mode: they include tax where local law expects it, such as the UK and EU, and tax is added at checkout elsewhere. The pricing page shows the tax a price includes, or "Tax calculated at checkout" when there's none to show.
- To change which plan is highlighted as "Most popular", set `featured: true` on that tier.
- `catalog.json` is gitignored because the IDs belong to your Paddle account. Run `pnpm seed` once per environment, and again after switching `NEXT_PUBLIC_PADDLE_ENV`. The app refuses to start if the file was seeded for the other environment.

## How a purchase flows

1. The home page (`/`) shows localised prices from Paddle.js `PricePreview`. Paddle detects the visitor's country from their IP address unless they pick one in the "Preview localized prices" banner.
2. **Get started** links to `/checkout/<priceId>`. Only catalog prices have a page there; any other ID is a 404.
   - **Signed out:** `src/proxy.ts` sends the visitor to `/signup?callbackURL=/checkout/<priceId>`, and they come back to the same checkout after signing up.
3. The checkout page calls the `startCheckout` server action ([`src/app/(site)/checkout/actions.ts`](../src/app/(site)/checkout/actions.ts)). It checks the price against the catalog again and creates a Paddle transaction with `customData.userId`. Paddle copies this to the subscription, so webhooks can link it to the user.
4. The page opens Paddle Checkout for that transaction, with the user's email filled in.
5. On success, Paddle redirects to `/checkout/success`. That page reads `getEntitlements(userId)` and refreshes every 2 seconds until the plan appears. It gives up after about a minute with a "taking longer than usual" message.

## Inline checkout (default)

[`src/components/checkout/inline-checkout.tsx`](../src/components/checkout/inline-checkout.tsx) embeds Paddle's payment form in the page, inside a `.paddle-checkout-frame` element. Everything around it is the app's own UI.

- **Order summary:** [`order-summary.tsx`](../src/components/checkout/order-summary.tsx) is built from Paddle's checkout events (`checkout.loaded`, `checkout.updated` and so on). Subtotal, tax, discount and total update as the visitor changes their country or postcode. Components subscribe to these events with `useCheckoutEvents` from [`use-paddle.ts`](../src/components/paddle/use-paddle.ts), because Paddle.js accepts only one `eventCallback`.
- **Monthly/yearly switch:** links to the other price's checkout page, which starts a new transaction for it.
- **Look and feel:** change `INLINE_SETTINGS` in `inline-checkout.tsx` (`variant`, `frameStyle`, `frameInitialHeight`). The theme follows the visitor's light or dark setting, through `checkoutTheme()`. See [Paddle's inline checkout guide](https://developer.paddle.com/build/checkout/build-branded-inline-checkout) for every setting.

## Overlay checkout

The same page has an **Open this checkout as an overlay** link. It reopens the same transaction with `displayMode: "overlay"`. When the visitor closes the overlay, checkout goes back inline. Page scrolling is locked while an overlay is open.

To use the overlay only, without a checkout page:

1. Point **Get started** on the pricing cards in `tier-card.tsx` at a button that calls `startCheckout(priceId)` instead of linking to `/checkout/<priceId>`.
2. Open the result with overlay settings:

   ```ts
   paddle.Checkout.open({
     transactionId,
     customer: { email },
     settings: {
       displayMode: "overlay",
       successUrl: new URL("/checkout/success", window.location.origin).href,
     },
   });
   ```

3. For signed-out visitors, `startCheckout` redirects to sign-up. Send them back to `/` and reopen checkout from there.
