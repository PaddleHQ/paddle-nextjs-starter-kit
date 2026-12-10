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
3. The checkout page calls `startCheckout` ([`src/components/checkout/start-checkout.ts`](../src/components/checkout/start-checkout.ts)), which asks the Paddle Better Auth plugin for a transaction with `authClient.paddle.checkout({ plan, annual, disableRedirect: true })`. On the server, the plugin:
   - looks the price up from the plan name, so the browser can't choose a price outside the catalog.
   - creates the user's Paddle customer on their first checkout and saves it as `user.paddleCustomerId`. Its webhooks use that link to work out whose subscription it is.
   - creates the transaction for that customer, tagged with `customData.userId`.
   - refuses with `ALREADY_SUBSCRIBED` when the user has a subscription that isn't canceled. The page then points them to the dashboard.
4. The page opens Paddle Checkout for that transaction. The transaction already has the customer, so Paddle doesn't ask for an email.
5. On success, Paddle redirects to `/checkout/success?transaction=<transactionId>`. That page reads `getEntitlements(userId)` and refreshes every 2 seconds until the plan appears. It gives up after about a minute with a "taking longer than usual" message.
   - Anyone signed in can open that URL, so before the page says "Payment received" it checks with `hasPaid` ([`src/lib/payment.ts`](../src/lib/payment.ts)) that the transaction is paid and is this user's. Otherwise it shows "We couldn't find a payment".

## Inline checkout

[`src/components/checkout/inline-checkout.tsx`](../src/components/checkout/inline-checkout.tsx) embeds Paddle's payment form in the page, inside a `.paddle-checkout-frame` element. Everything around it is the app's own UI.

- **Order summary:** [`order-summary.tsx`](../src/components/checkout/order-summary.tsx) is built from Paddle's checkout events (`checkout.loaded`, `checkout.updated` and so on). Subtotal, tax, discount and total update as the visitor changes their country or postcode. Components subscribe to these events with `useCheckoutEvents` from [`use-paddle.ts`](../src/components/paddle/use-paddle.ts), because Paddle.js accepts only one `eventCallback`.
- **Monthly/yearly switch:** swaps the price on the open checkout with `paddle.Checkout.updateItems`, so the transaction and Paddle's form stay as they are and nothing reloads. The switch shows the choice straight away, and the totals follow when Paddle's `checkout.items.updated` event arrives. The address bar then changes to the new price's `/checkout/<priceId>`, so a refresh keeps the billing period.
- **Yearly offer:** under the switch, monthly buyers see "Save £48 a year" with a **Switch to yearly** link. [`use-yearly-saving.ts`](../src/components/checkout/use-yearly-saving.ts) works the amount out from `PricePreview` as twelve monthly payments minus the yearly price, in the checkout's country and currency. The line is hidden when yearly isn't cheaper.
- **Layout:** change `INLINE_SETTINGS` in `inline-checkout.tsx` (`variant`, `frameStyle`, `frameInitialHeight`). The theme follows the visitor's light or dark setting, through `resolvedTheme()`. See [Paddle's inline checkout guide](https://developer.paddle.com/build/checkout/build-branded-inline-checkout) for every setting.

## Checkout styles

Paddle.js can't set colours, corners or fonts. Paddle keeps them as account settings, one set for light mode and one for dark. `pnpm checkout:style` sets them to match the site: the same button and field colours, 48px controls with 10px corners, flat inputs and labels above the fields.

- Run it once per environment, like `pnpm seed`. The API key needs the `checkout_settings.write` permission.
- These styles apply to every inline and hosted checkout on the Paddle account, not just this app. On an account other checkouts already use, check before you run it.
- To change the look, edit [`scripts/style-checkout.mts`](../scripts/style-checkout.mts) and run it again. `LIGHT` and `DARK` copy the colour tokens from `src/app/globals.css`, so update both when you change the theme.
- Paddle offers a fixed list of fonts, so the form uses Helvetica Neue rather than the site's Instrument Sans. The footer and focus ring colour can't be changed.
- The same settings are under **Paddle > Checkout > Checkout configuration > Styling**, and [Paddle's branding guide](https://developer.paddle.com/build/checkout/brand-customize-inline-checkout) describes each one.

## Using an overlay instead

The kit ships with inline checkout only. To open Paddle's overlay from the pricing page, without a checkout page:

1. Point **Get started** on the pricing cards in `tier-card.tsx` at a button that calls `startCheckout(tier, interval)` instead of linking to `/checkout/<priceId>`.
2. Open the result with overlay settings:

   ```ts
   paddle.Checkout.open({
     transactionId,
     settings: {
       displayMode: "overlay",
       successUrl: new URL(`/checkout/success?transaction=${transactionId}`, window.location.origin).href,
     },
   });
   ```

3. For signed-out visitors, `startCheckout` returns `{ signedOut: true }`. Send them to sign-up, then back to `/` to reopen checkout from there.
4. Paddle's overlay doesn't stop the page behind it from scrolling. Set `overflow: hidden` on `<html>` on `checkout.loaded` and clear it on `checkout.closed`.

## An email Paddle already knows

Paddle allows one customer per email. If Paddle already has a customer for the user's email and the email isn't verified, the plugin won't link it and checkout shows "This email address already has a billing account we couldn't link". You'll meet this in development after resetting your database: sign up with a new address, such as `you+2@example.com`.

