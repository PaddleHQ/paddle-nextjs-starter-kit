---
name: edit-plans
description: Set up or change the plans this app sells — fill in Paddle price IDs, add, rename or remove a tier, change features or prices, or swap to live prices. Use when touching src/catalog.ts or when the pricing page shows setup steps instead of plans.
---

# Edit the plans

Plans live in `src/catalog.ts`, and nowhere else. `src/lib/catalog.ts` loads them, checks them, and hands them to the pricing page, checkout, the Paddle Better Auth plugin and the entitlements code. Never hard-code a price ID or tier anywhere else.

Each tier has:

- `id`: saved on every subscription as its plan. See "Renaming a tier" below before changing it.
- `name`, `description`, `features`: shown on the pricing page and the dashboard.
- `featured`: highlights the tier as "Most popular".
- `prices.month` and `prices.year`: recurring Paddle price IDs (`pri_…`).

## Fill in the price IDs

A fresh copy ships with `pri_REPLACE_ME` in every price. Until every placeholder is replaced, the pricing page shows setup steps and no checkout opens.

Each tier needs a Paddle product with two recurring prices, one billed monthly and one yearly, in the same environment as `NEXT_PUBLIC_PADDLE_ENV`. Sandbox and live IDs look alike, but each works only in its own environment.

If the Paddle MCP server is connected, create them with it:

1. Create a product per tier, using the tier's `name` and `description`.
2. Add a monthly price (`billing_cycle: { interval: "month", frequency: 1 }`) and a yearly price (`interval: "year"`) to each. Ask the user for amounts and currency if they haven't given them.
3. Write the new price IDs into `src/catalog.ts`.

If it isn't connected, point the user to the [Paddle MCP server setup guide](https://developer.paddle.com/sdks/ai/paddle-mcp?utm_source=dx&utm_medium=paddle-nextjs-starter-kit), or tell them to create the prices in **Paddle > Catalog > Products** and paste the IDs. Don't invent price IDs.

## Change the plans

| Change | What to do |
| --- | --- |
| Add a tier | Add an entry to `tiers` with a unique `id` and its own two prices. |
| Remove a tier | Remove the entry. Existing subscribers keep paying in Paddle but lose access in the app, because `getEntitlements` can't find their plan. Move them first, or keep the tier and stop showing it. |
| Change features or copy | Edit `features`, `name` or `description`. Features are display text, not access rules: see the `gate-features` skill. |
| Change a price | Create a new price in Paddle and swap its ID in. Existing subscribers stay on the old price until you move them. |
| Go live | Create the same products in the live account and swap every ID. The `deploy-and-go-live` skill covers the rest. |

### Renaming a tier

Don't change a tier's `id` once anyone has subscribed to it. Each subscription row stores the `id` as its `plan`, so the change cuts those users off. Change `name` instead.

## Checks

`src/lib/catalog.ts` refuses to build or start if:

- a price isn't shaped like `pri_…`;
- two tiers or intervals share a price ID;
- two tiers share an `id`;
- there are no tiers.

These checks don't confirm that a price exists in Paddle. If the pricing page says "Price unavailable right now", the price is from a different account or environment, inactive, not recurring, or billed on a different interval from the one it's listed under.

The kit supports exactly two intervals, `month` and `year` (`intervals` in `src/lib/catalog.ts`). Adding another means changing the pricing controls, checkout switch and plan-change dialog too.

## Verify

```bash
pnpm test src/lib/catalog.test.ts
pnpm build
```

Then load `/` and check every tier shows a price for both intervals.

More detail: `docs/pricing-and-checkout.md`.
