# Paddle Billing Next.js starter kit

A subscription app built with Next.js and [Paddle Billing](https://www.paddle.com/billing?utm_source=dx&utm_medium=paddle-nextjs-starter-kit): a localized pricing page, inline checkout, and a dashboard where customers manage their subscription. Paddle webhooks keep each user's subscription in your own database, so the app can decide what they have access to without calling Paddle.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FPaddleHQ%2Fpaddle-nextjs-starter-kit&env=PADDLE_API_KEY%2CNEXT_PUBLIC_PADDLE_CLIENT_TOKEN%2CPADDLE_NOTIFICATION_WEBHOOK_SECRET%2CNEXT_PUBLIC_PADDLE_ENV%2CBETTER_AUTH_SECRET&envDescription=Paddle%20credentials%20from%20the%20same%20account%2C%20and%20a%20random%20secret%20for%20Better%20Auth%20%28openssl%20rand%20-base64%2032%29.&envLink=https%3A%2F%2Fdeveloper.paddle.com%2Fget-started%2Fstarter-kits%2Fnextjs-saas%3Futm_source%3Ddx%26utm_medium%3Dpaddle-nextjs-starter-kit&project-name=paddle-nextjs-starter-kit&repository-name=paddle-nextjs-starter-kit&stores=%5B%7B%22type%22%3A%22integration%22%2C%22protocol%22%3A%22storage%22%2C%22integrationSlug%22%3A%22neon%22%2C%22productSlug%22%3A%22neon%22%7D%5D)

The [step-by-step tutorial](https://developer.paddle.com/get-started/starter-kits/nextjs-saas?utm_source=dx&utm_medium=paddle-nextjs-starter-kit) on the Paddle developer docs takes you from this button to a test payment.

## What's included

- **Pricing page** at `/`, with prices localized by Paddle.js for the visitor's country.
- **Inline checkout** at `/checkout/<priceId>`, with an order summary and a monthly/yearly switch.
- **Sign-up and login** with email and password, and optionally GitHub.
- **Subscription page** at `/dashboard/subscription`: pause, resume, cancel, change plan with a preview of the charge, recent payments and invoice downloads.
- **Webhook sync** of every `subscription.*` event into Postgres, which the app reads to decide access.

## How it fits together

```mermaid
flowchart LR
  browser[Browser] -->|Paddle.js: prices, checkout| paddle[Paddle]
  browser --> app[Next.js app]
  app -->|Paddle API: customers, transactions, subscription changes| paddle
  paddle -->|webhooks to /api/auth/paddle/webhook| app
  app --> db[(Postgres)]
```

| Layer | Tool |
| --- | --- |
| Framework | [Next.js](https://nextjs.org) with the App Router and Cache Components |
| Auth | [Better Auth](https://better-auth.com) with the [Paddle Better Auth plugin](https://www.npmjs.com/package/@paddle/better-auth) |
| Database | Postgres with [Drizzle](https://orm.drizzle.team) |
| Payments | [Paddle Node.js SDK](https://github.com/PaddleHQ/paddle-node-sdk) and [Paddle.js](https://github.com/PaddleHQ/paddle-js-wrapper) |
| UI | [Tailwind CSS](https://tailwindcss.com) and [shadcn/ui](https://ui.shadcn.com) |

The Paddle Better Auth plugin does most of the billing work. It links each user to a Paddle customer, creates checkout transactions, applies subscription changes, and turns webhooks into rows in the `subscription` table. The app's own code is the UI around it and the rules for who gets what, in `src/lib`.

## Your plans

Plans live in [`src/catalog.ts`](src/catalog.ts). It ships with placeholder price IDs, and the pricing page shows setup steps until you replace them with prices from your own Paddle account. [Pricing and checkout](docs/pricing-and-checkout.md) explains how to create them, in the Paddle dashboard or with the [Paddle MCP server](https://developer.paddle.com/sdks/ai/paddle-mcp?utm_source=dx&utm_medium=paddle-nextjs-starter-kit).

## Run it locally

You need Node.js 20.9 or later, [pnpm](https://pnpm.io), and Docker for the database.

```bash
pnpm install
docker compose up -d        # Postgres on localhost:5432
cp .env.example .env.local  # then fill it in, see below
pnpm db:migrate
pnpm dev
```

Paddle can't send webhooks to `localhost`. To test the whole flow, point a notification destination at a tunnel such as ngrok or cloudflared.

## Environment variables

`src/env.ts` checks these when the app builds and starts, and names any that are missing or don't match each other. [`.env.example`](.env.example) says where to find each one.

| Variable | What it's for |
| --- | --- |
| `DATABASE_URL` | Postgres connection string. The Vercel deploy sets it through Neon. |
| `NEXT_PUBLIC_PADDLE_ENV` | `sandbox` or `production`. Every Paddle value must come from that account. |
| `PADDLE_API_KEY` | Server-side Paddle API key. |
| `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` | Client-side token for Paddle.js. |
| `PADDLE_NOTIFICATION_WEBHOOK_SECRET` | Secret of the notification destination at `<app URL>/api/auth/paddle/webhook`, subscribed to every `subscription.*` event. |
| `BETTER_AUTH_SECRET` | Random secret of at least 32 characters, for signing sessions. |
| `BETTER_AUTH_URL` | The URL the app is served from. Leave it unset on Vercel, which uses the deployment's URL. |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Optional, for GitHub login. Set both or neither. |

## Deploying

The kit runs on any host that runs Next.js, with any PostgreSQL database. The deploy button uses Vercel and Neon because it can set both up for you.

- **On Vercel**, [`vercel.json`](vercel.json) runs `pnpm db:migrate` before each build, so the database schema stays in step with the code. `BETTER_AUTH_URL` can stay unset.
- **On another host**, set every variable in the table above, including `BETTER_AUTH_URL`, for the build as well as at runtime. Run `pnpm db:migrate` against your production database before starting the new version.

Before you take real payments, switch to your live Paddle account: live prices in `src/catalog.ts`, live credentials, a new database and a new `BETTER_AUTH_SECRET`. [Deploy and go live](.agents/skills/deploy-and-go-live/SKILL.md) lists every step.

## Working with an AI agent

The kit is set up for coding agents such as Claude Code, Codex and Cursor:

- [`AGENTS.md`](AGENTS.md) gives agents the rules in [`CONTRIBUTING.md`](CONTRIBUTING.md) and the version-matched Next.js docs.
- [`.agents/skills/`](.agents/skills) holds skills for the jobs you're most likely to ask for. Codex and Cursor load them from there, and Claude Code from `.claude/skills`, which links to the same folder.

| Skill | Use it to |
| --- | --- |
| [`edit-plans`](.agents/skills/edit-plans/SKILL.md) | Set up or change your plans and Paddle prices. |
| [`gate-features`](.agents/skills/gate-features/SKILL.md) | Limit features to paying users or to specific plans. |
| [`extend-billing`](.agents/skills/extend-billing/SKILL.md) | React to webhooks, or change checkout, plan changes, pause and cancel. |
| [`test-billing-locally`](.agents/skills/test-billing-locally/SKILL.md) | Test against the Paddle sandbox, and find out why a purchase didn't show up. |
| [`deploy-and-go-live`](.agents/skills/deploy-and-go-live/SKILL.md) | Deploy anywhere and switch to live payments. |

Connect the [Paddle MCP server](https://developer.paddle.com/sdks/ai/paddle-mcp?utm_source=dx&utm_medium=paddle-nextjs-starter-kit) too, so your agent can create products and prices in your Paddle account.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Starts the dev server. |
| `pnpm build`, `pnpm start` | Builds and serves the production app. |
| `pnpm test` | Runs the Vitest suite. `pnpm test:watch` re-runs it on change. |
| `pnpm lint` | Runs ESLint. |
| `pnpm db:migrate` | Applies the migrations in `drizzle/`. |
| `pnpm db:generate` | Writes a new migration after you change the schema in `src/db`. |
| `pnpm auth:generate` | Regenerates `src/db/auth-schema.ts` after you change Better Auth plugins or options. |

## More docs

- [Changing the code](CONTRIBUTING.md): the rules the kit is built on, and how to check a change.
- [Pricing and checkout](docs/pricing-and-checkout.md): the catalog, how a purchase flows, inline checkout and the overlay alternative.
- [Plan changes](docs/plan-changes.md): upgrades, downgrades and the proration policy.
