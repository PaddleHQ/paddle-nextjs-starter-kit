# Plan changes

Users move between tiers and switch between monthly and yearly billing from **Change plan** on the subscription page. They see what they'll be charged or credited before they confirm.

## How it works

1. The dialog (`src/components/dashboard/subscription/change-plan.tsx`) lists the plans from the catalog. See [Pricing and checkout](pricing-and-checkout.md) for where that comes from.
2. Picking a plan calls the `previewPlanChange` server action, which asks Paddle what the change would bill.
3. Confirming calls `changePlan`, which applies it.

Both actions are in `src/app/dashboard/subscription/actions.ts`. They check the session, check the request against the user's live subscription with `resolvePlanChange`, then call the Paddle Better Auth plugin (`paddleSubscriptionPreview` and `paddleSubscriptionUpdate`). The plugin checks the subscription belongs to the signed-in user.

## Proration policy

The policy is one function, `planChangeProration` in `src/lib/plan-change.ts`. `src/lib/auth.ts` passes it to the plugin as `prorationBillingMode`, so previews and updates always use the same mode.

The kit uses `prorated_immediately` for every change:

| Change | What the user sees |
| --- | --- |
| Upgrade | Charged the prorated difference today |
| Downgrade | Credited the unused time today. The credit goes to their Paddle balance and comes off upcoming payments. It isn't refunded. |
| Monthly ↔ yearly | Charged or credited today, and the billing period restarts today |

Paddle swaps the plan straight away in every proration mode. The mode only decides when the money moves, so there is no way to keep a user on the higher tier until their period ends without building that yourself.

To change the policy, return a different mode from `planChangeProration`. It receives the subscription row, the plan being moved to and its price ID. Paddle limits which modes you can use:

- Switching billing interval only accepts `prorated_immediately`, `full_immediately` or `do_not_bill`.
- A trialing subscription only accepts `do_not_bill`, which is why the function returns it during a trial.
- A change that nets to less than Paddle's minimum charge is rejected.

## When a change is blocked

`canChangePlan` in `src/lib/subscription-state.ts` allows a change only on an `active` or `trialing` subscription with no scheduled pause or cancel. The dialog hides the button otherwise, and `resolvePlanChange` enforces the same rule on the server. Undo the scheduled change or resume the subscription first.

## Failed payments

The plugin leaves Paddle's `on_payment_failure` at its default, `prevent_change`. If the payment for an upgrade is declined, Paddle makes no change and the dialog shows why. `planChangeErrors` in `src/lib/plan-change.ts` maps the Paddle error codes a plan change can expect to messages for the user. Any other error shows a generic message and is logged on the server.

## Entitlements

Paddle sends `subscription.updated` after a change. The plugin updates the subscription row, and `getEntitlements` returns the new plan's features from then on. The subscription page reads Paddle directly, so it shows the new plan before the webhook lands.
