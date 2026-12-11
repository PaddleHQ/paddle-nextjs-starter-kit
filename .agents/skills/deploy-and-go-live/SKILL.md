---
name: deploy-and-go-live
description: Deploy the app to Vercel or any other host with Postgres, and switch it from the Paddle sandbox to live payments. Use when deploying, setting production environment variables, running migrations in production, or going live.
---

# Deploy and go live

Deploying and going live change what real customers see and pay. Explain each step to the user and let them run anything that touches production, such as setting production variables, running migrations against a production database, or deploying. Don't do these yourself unless they ask you to.

## What any host needs

- Node.js 20.9 or later, and a PostgreSQL database.
- These environment variables, set when the app builds as well as when it runs, because `src/env.ts` checks them in both places:

  | Variable | Notes |
  | --- | --- |
  | `DATABASE_URL` | The production database. |
  | `NEXT_PUBLIC_PADDLE_ENV` | `sandbox` or `production`. Every Paddle value below must come from that account. |
  | `PADDLE_API_KEY` | Needs Write permission for Customer, Transaction, Subscription and Customer portal session. |
  | `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` | Client-side token from the same account. |
  | `PADDLE_NOTIFICATION_WEBHOOK_SECRET` | From a notification destination at `<app URL>/api/auth/paddle/webhook`, subscribed to every `subscription.*` event. |
  | `BETTER_AUTH_SECRET` | A new random value, at least 32 characters: `openssl rand -base64 32`. |
  | `BETTER_AUTH_URL` | The public URL, such as `https://app.example.com`. Optional on Vercel only. |

- `pnpm db:migrate` run against the production database before the new version starts. It applies any migrations in `drizzle/` that the database hasn't had yet.

In Paddle, set a default payment link under **Checkout > Checkout settings**, or Paddle won't create transactions. In the live account, the domain must also be approved under **Checkout > Website approval**.

## Vercel

The deploy button in `README.md` creates the project, a Neon database, and prompts for the Paddle and Better Auth variables. `vercel.json` runs `pnpm db:migrate && pnpm build`, so every deploy migrates first. `src/lib/app-url.ts` works out the app URL from Vercel's own variables, so `BETTER_AUTH_URL` can stay unset. Set it if the app has a custom domain that isn't the project's production domain.

## Other hosts

Build with `pnpm build` and start with `pnpm start`. Run `pnpm db:migrate` as a release step before switching traffic over.

`NEXT_PUBLIC_PADDLE_ENV` and `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` are written into the browser bundle when the app builds, so they must be set for the build. To build a Docker image without the server-side secrets, set `SKIP_ENV_VALIDATION=1` for the build step only. The app still checks every variable when it starts.

## Go live

1. In the live Paddle account, create the same products and prices, then swap the live price IDs into `src/catalog.ts` (see the `edit-plans` skill). Sandbox IDs don't exist in live.
2. Create a live API key, client-side token (starting `live_`) and notification destination.
3. Set `NEXT_PUBLIC_PADDLE_ENV=production` and the live values. `src/env.ts` refuses a sandbox key or token alongside `production`.
4. Use a new database. Each user's `paddleCustomerId` points at a sandbox customer that doesn't exist in live.
5. Generate a new `BETTER_AUTH_SECRET`, so sandbox sessions don't carry over.
6. Deploy, then make a real purchase and refund it in Paddle to confirm the whole flow.

Keep a separate sandbox deployment, with its own database, for testing changes after launch.
