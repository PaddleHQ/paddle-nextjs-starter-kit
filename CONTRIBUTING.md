# Changing the code

These are the rules the kit is built on. Most of them exist because billing code fails quietly: a missing check still renders a page, it just renders it for the wrong person. Read [`README.md`](README.md) first for how the parts fit together.

## Plans come from one file

[`src/catalog.ts`](src/catalog.ts) is the only list of plans and prices. Everything else reads it through [`src/lib/catalog.ts`](src/lib/catalog.ts), which checks it when the app builds. When a request carries a price ID, turn it into a plan with `findCatalogPrice`, so nobody can open a checkout for a price you don't sell. Don't change a tier's `id` once people have subscribed to it: each subscription stores the `id` as its plan.

## Check the session on the server

Call `requireSession()` from [`src/lib/session.ts`](src/lib/session.ts) in every protected page and server action. [`src/proxy.ts`](src/proxy.ts) redirects visitors without a session cookie, but it doesn't check the cookie is valid, so it only saves a round trip.

## Decide access with `getEntitlements`

[`getEntitlements`](src/lib/entitlements.ts) is the one place that decides what a user can use, from the subscription row Paddle's webhooks keep up to date. Use it rather than querying the `subscription` table or calling Paddle. Gate features on the plan's `id`, not on the `features` text, which is marketing copy. Hiding a button isn't enough: the server action behind it has to check too.

## Let the plugin do the billing

The [Paddle Better Auth plugin](https://www.npmjs.com/package/@paddle/better-auth), configured in [`src/lib/auth.ts`](src/lib/auth.ts), creates checkouts, changes subscriptions and processes webhooks. Its endpoints on `auth.api` check that a subscription belongs to the signed-in user. To react to billing events, add its callbacks there rather than a webhook route of your own.

[`paddleSdk`](src/lib/paddle.ts) calls the Paddle API with the secret key and no ownership check. Use it on the server only, and only with IDs that came from the user's own records.

## Server actions

Validate every argument with zod, because it arrives from the browser. Return `{ ok: false, error }` with a message for the user instead of throwing. [`src/app/dashboard/subscription/actions.ts`](src/app/dashboard/subscription/actions.ts) shows the pattern.

## Next.js

The kit uses Next.js 16 with Cache Components, so anything that reads the session or request renders inside a `<Suspense>` boundary. APIs have changed since older versions: the docs for the installed version are in `node_modules/next/dist/docs/`.

## Database

Schema changes go through Drizzle. Add your own tables in a new file under `src/db/` and export them from `src/db/schema.ts`. Better Auth's tables are generated: after changing Better Auth or plugin options, run `pnpm auth:generate` rather than editing `src/db/auth-schema.ts`. Then run `pnpm db:generate` and commit the new migration in `drizzle/`.

## Tests

Rules that decide money or access, such as the catalog checks, entitlements, plan changes and subscription states, are pure functions in `src/lib` with tests beside them. Keep new rules pure so they can be tested the same way.

Before you push:

```bash
pnpm lint
pnpm test
pnpm build
```

The unit tests don't call Paddle, so check billing changes against the sandbox too. [Test billing locally](.agents/skills/test-billing-locally/SKILL.md) walks through it.

## Reporting problems with the kit

If you've spotted a problem with the starter kit or have a feature request, please [open an issue](https://github.com/PaddleHQ/paddle-nextjs-starter-kit/issues).

For help with the Paddle API or building your integration, contact our support team at [sellers@paddle.com](mailto:sellers@paddle.com).
