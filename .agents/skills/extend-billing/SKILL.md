---
name: extend-billing
description: Change how the app handles billing — react to Paddle webhooks, run code when a subscription starts, changes or ends, change checkout, plan changes, proration, pause or cancel, or call the Paddle API. Use when editing src/lib/auth.ts, the subscription page or its server actions, or anything under src/components/checkout.
---

# Extend billing

Most billing logic lives in the Paddle Better Auth plugin (`@paddle/better-auth`), configured in `src/lib/auth.ts`. The app's own code is the UI around it and a few rules in `src/lib`. Before writing billing code, check whether the plugin already does it. Its options are typed in `node_modules/@paddle/better-auth/dist/index.d.ts`, and its README is in the same package.

## How it fits together

- **Routes.** Better Auth serves everything under `/api/auth/*` from `src/app/api/auth/[...all]/route.ts`, including the plugin's endpoints and its webhook at `/api/auth/paddle/webhook`. Don't add a separate webhook route.
- **Webhooks.** The plugin verifies each webhook with `PADDLE_NOTIFICATION_WEBHOOK_SECRET` and turns every `subscription.*` event into a row in the `subscription` table. It finds the owner through `user.paddleCustomerId`, never through `custom_data`, which anyone can set.
- **Reads.** Access comes from that table through `getEntitlements` (see the `gate-features` skill). The subscription page reads Paddle live through `getSubscriptionDetails` in `src/lib/billing.ts`, so it shows an action's result before the webhook lands.
- **Writes.** Server actions call the plugin's endpoints on `auth.api` (`paddleSubscriptionPause`, `paddleSubscriptionResume`, `paddleSubscriptionCancel`, `paddleSubscriptionPreview`, `paddleSubscriptionUpdate` and so on). The plugin checks that the subscription belongs to the signed-in user.

## Run code on billing events

Add callbacks to the `paddle({ ... })` options in `src/lib/auth.ts`:

| Callback | Fires |
| --- | --- |
| `onGrantAccess({ userId, subscription, reason })` | Access starts: `active`, `trialing` or `resumed`. |
| `onRevokeAccess({ userId, subscription, reason })` | Access ends: `canceled`, `paused`, or `past_due` when `revokePastDue` is on. |
| `subscription.onSubscriptionCreated` / `onSubscriptionUpdated` / `onSubscriptionCanceled` | The matching `subscription.*` event, with `{ userId, subscription, event }`. |
| `onEvent(event)` | Every verified webhook, of any type. |

Rules for callbacks:

- Make them idempotent. Paddle delivers webhooks at least once and sometimes out of order.
- The plugin runs the callbacks before it saves the subscription row. Use the `subscription` it passes you; `getEntitlements` still returns the old state at that point.
- A thrown error fails the webhook: the row isn't saved and Paddle retries the event later, firing the callbacks again. Throw only for problems a retry can fix, and keep the callbacks fast.
- For an event outside `subscription.*`, such as `transaction.completed` or `adjustment.created`, handle it in `onEvent` and tell the user to subscribe their notification destination to it too. The destination only sends the events it's subscribed to.

## Checkout

- A checkout is always for a catalog price. The checkout page resolves its URL with `findCatalogPrice` from `src/lib/catalog.ts`, and `startCheckout` (`src/components/checkout/start-checkout.ts`) passes the plugin a plan name and interval, never a price ID. Keep it that way, so the browser can't choose a price.
- The plugin refuses a second subscription for the same user (`ALREADY_SUBSCRIBED`). Changing plan goes through the plan-change dialog instead.
- To use Paddle's overlay instead of inline checkout, follow "Using an overlay instead" in `docs/pricing-and-checkout.md`.

## Plan changes and proration

Read `docs/plan-changes.md` first. In short:

- `planChangeProration` in `src/lib/plan-change.ts` is the proration policy. The plugin uses it for both previews and updates, so they always agree. Paddle only accepts `do_not_bill` for a trialing subscription.
- `resolvePlanChange` checks every request against the live subscription on the server. Keep it in the path of any new plan-change code.
- `canChangePlan` and `availableActions` in `src/lib/subscription-state.ts` decide which buttons appear for each status. The server actions enforce the same rules, so change both together and update `src/lib/subscription-state.test.ts`.

## Writing a server action

Follow `src/app/dashboard/subscription/actions.ts`:

1. Validate every argument with zod. IDs arrive from the browser.
2. Call `requireSession()`.
3. Call the plugin through `auth.api`, passing `await headers()` so it knows the user.
4. Map errors with `actionErrorMessage` and return `{ ok: false, error }` rather than throwing.
5. Call `refresh()` so the page re-reads Paddle.

## Calling the Paddle API directly

Use `paddleSdk` from `src/lib/paddle.ts`, on the server only, because it holds the API key. It doesn't check ownership. Only pass it IDs that came from the user's own subscription row or from a plugin call made with their session, like `getPaymentMethod` does with IDs from `getRecentPayments`. The API key needs permission for whatever you call: tell the user which permission to add if a call returns 403.

## Database changes

- To store data of your own, add a Drizzle table in a new file under `src/db/`, export it from `src/db/schema.ts`, then run `pnpm db:generate` and `pnpm db:migrate`.
- After changing Better Auth or plugin options that affect the schema, run `pnpm auth:generate` to rewrite `src/db/auth-schema.ts`, then `pnpm db:generate`. Don't edit `auth-schema.ts` by hand.
- Commit the generated files in `drizzle/`.

## Verify

```bash
pnpm lint
pnpm test
pnpm build
```

Webhook behaviour needs a real Paddle sandbox: see the `test-billing-locally` skill.
