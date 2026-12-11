# Pricing and checkout

## Plans come from `src/catalog.ts`

[`src/catalog.ts`](../src/catalog.ts) lists the plans you sell: each tier's name, description, features and its monthly and yearly Paddle price IDs. The app reads plans only from that file, through [`src/lib/catalog.ts`](../src/lib/catalog.ts). It ships with `pri_REPLACE_ME` placeholders, so a fresh copy builds and deploys. Until you replace them, the pricing page shows setup steps instead of plans, and no checkout opens.

### Create your products and prices

Each tier needs a product in Paddle with two recurring prices: one billed every month and one billed every year. Use the same Paddle environment as `NEXT_PUBLIC_PADDLE_ENV`, because sandbox and live IDs look alike but only work in their own environment.

**With the Paddle MCP server.** Connect your agent to the [Paddle MCP server](https://developer.paddle.com/sdks/ai/paddle-mcp?utm_source=dx&utm_medium=paddle-nextjs-starter-kit) using your sandbox API key, then ask it something like:

> Using the Paddle MCP server, create a product for each tier in `src/catalog.ts`, using its name and description. Give each product a monthly and a yearly recurring price in USD: Starter $10 and $100, Pro $30 and $300, Advanced $60 and $600. Then replace the placeholder price IDs in `src/catalog.ts` with the new ones.

**In the dashboard.** Go to **Paddle > Catalog > Products**, create a product for each tier, and add a monthly and a yearly price to each. Click the menu next to a price, choose **Copy price ID**, and paste it into `src/catalog.ts`.

### Editing your plans

- To add, remove or rename a tier, or change its features, edit `src/catalog.ts`. Changing a tier's `id` cuts off people already subscribed to it, because each subscription stores the tier `id` as its plan.
- To change what a plan costs, create a new price in Paddle and swap its ID in. Existing subscribers stay on the old price until you move them.
- To highlight a plan as "Most popular", set `featured: true` on that tier.
- Paddle sets each visitor's currency and tax. To show local prices rather than converted ones, add price overrides for those countries in Paddle. The tax mode on each price decides whether the price includes tax.
- When you go live, create the same products in your live account and swap in the live price IDs.

### Checks on your price IDs

- When the app builds or starts, it refuses IDs that aren't price IDs (`pri_…`), a price used twice and a tier `id` used twice.
- If the pricing page shows "Price unavailable right now", check that each price ID is from the same Paddle account and environment as your API key and client-side token. Also check that it's active, recurring, and billed on the interval it's listed under.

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
- **Look and feel:** change `INLINE_SETTINGS` in `inline-checkout.tsx` (`variant`, `frameStyle`, `frameInitialHeight`). The theme follows the visitor's light or dark setting, through `resolvedTheme()`. See [Paddle's inline checkout guide](https://developer.paddle.com/build/checkout/build-branded-inline-checkout?utm_source=dx&utm_medium=paddle-nextjs-starter-kit) for every setting.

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

