---
name: test-billing-locally
description: Run the app on your machine against the Paddle sandbox and test sign-up, checkout, webhooks and subscription changes end to end. Use when setting up local development, when a purchase doesn't show up in the app, or when checking a billing change before shipping it.
---

# Test billing locally

## Start the app

```bash
pnpm install
docker compose up -d        # Postgres on localhost:5432, database "paddle"
cp .env.example .env.local  # then fill it in
pnpm db:migrate
pnpm dev
```

`.env.example` says where each value comes from. Use sandbox credentials (`NEXT_PUBLIC_PADDLE_ENV=sandbox`, an API key starting `pdl_sdbx_apikey_`, a client-side token starting `test_`). `src/env.ts` names any variable that's missing or from the wrong environment when the app starts. Never print or commit `.env.local`.

If the pricing page shows setup steps, the catalog still has placeholder prices: see the `edit-plans` skill.

## Receive webhooks

Paddle can't reach `localhost`, and without webhooks a purchase never reaches the database. Expose the dev server with a tunnel:

```bash
cloudflared tunnel --url http://localhost:3000   # or: ngrok http 3000
```

Then, in the Paddle sandbox dashboard under **Developer tools > Notifications**, create a destination at `<tunnel URL>/api/auth/paddle/webhook`, subscribed to every `subscription.*` event. Put its secret in `PADDLE_NOTIFICATION_WEBHOOK_SECRET` and restart `pnpm dev`.

Keep browsing on `http://localhost:3000`. Only Paddle needs the tunnel, and `BETTER_AUTH_URL` stays `http://localhost:3000`.

The tunnel URL changes each time a free tunnel restarts, so update the destination when it does.

## Test the flow

1. Sign up at `/signup`.
2. Pick a plan on `/` and pay with the sandbox test card `4242 4242 4242 4242`, any future expiry date and CVC `100`.
3. The success page waits for the webhook, then links to the dashboard. `/dashboard` should show the plan.
4. On `/dashboard/subscription`, try change plan, pause, resume and cancel. The page reads Paddle live, and the dashboard follows once each webhook lands.

Paddle's webhook simulator sends made-up customers that aren't linked to any user, so the plugin logs "no user is linked to customer" and stores nothing. Use real sandbox checkouts to test subscription state.

## When a purchase doesn't show up

Work through these in order:

1. **Was the webhook delivered?** In Paddle, open the notification destination's logs. No attempts means the destination isn't subscribed to `subscription.*` events, or points at the wrong URL.
2. **Did it fail?** A 401 means `PADDLE_NOTIFICATION_WEBHOOK_SECRET` doesn't match the destination. A 5xx means the app threw: check the `pnpm dev` output.
3. **Did the plugin ignore it?** "no user is linked to customer" in the server log means the subscription's customer isn't the one the app created for this user, for example because the checkout didn't come from this app.
4. **Is the row there?** Look at the `subscription` table: `docker compose exec db psql -U postgres paddle -c 'select plan, status, price_id from subscription;'`.

## Reset the database

`docker compose down -v` deletes the local database. Afterwards, Paddle still has a customer for each email you used, and the app can't link to it, so checkout shows "This email address already has a billing account we couldn't link". Sign up with a fresh address such as `you+2@example.com`.

## Automated tests

```bash
pnpm test                        # Vitest, no Paddle or database needed
pnpm test src/lib/plan-change.test.ts
pnpm lint
pnpm build                       # also type-checks
```

The unit tests cover the pure rules in `src/lib` and the checkout and pricing components. They don't call Paddle, so a billing change still needs the manual flow above.
