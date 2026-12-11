# Contributing

## Rules for changing the code

- Plans live only in [`src/catalog.ts`](src/catalog.ts). Turn a price ID from a request into a plan with `findCatalogPrice`, so nobody can check out a price you don't sell.
- Call `requireSession()` in every protected page and server action. [`src/proxy.ts`](src/proxy.ts) only checks that a session cookie exists.
- Decide access with `getEntitlements`, and gate on the plan's `id` rather than its feature text. Check again in the server action, not just in the UI.
- Make billing changes through the Paddle Better Auth plugin in [`src/lib/auth.ts`](src/lib/auth.ts), which checks the user owns the subscription. Use `paddleSdk` on the server only.
- Validate server action arguments with zod.

Before you push, run `pnpm lint`, `pnpm test` and `pnpm build`. The tests don't call Paddle, so check billing changes in the sandbox too.

## Reporting problems

If you've spotted a problem with the starter kit or have a feature request, please [open an issue](https://github.com/PaddleHQ/paddle-nextjs-starter-kit/issues).

For help with the Paddle API or building your integration, contact our support team at [sellers@paddle.com](mailto:sellers@paddle.com).
