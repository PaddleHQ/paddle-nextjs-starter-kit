import { paddle } from "@paddle/better-auth";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { env } from "@/env";
import { appURL } from "@/lib/app-url";
import { plans } from "@/lib/catalog";
import { paddleSdk } from "@/lib/paddle";
import { PASSWORD_MIN_LENGTH } from "@/lib/password";
import { planChangeProration } from "@/lib/plan-change";

export const githubEnabled = Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET);

export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: appURL.url,
  trustedOrigins: appURL.trustedOrigins,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: { enabled: true, minPasswordLength: PASSWORD_MIN_LENGTH },
  socialProviders: githubEnabled
    ? { github: { clientId: env.GITHUB_CLIENT_ID!, clientSecret: env.GITHUB_CLIENT_SECRET! } }
    : {},
  // Paddle delivers webhooks from a handful of IPs, so a burst would trip the per-IP limit and push events into Paddle's retry backoff.
  rateLimit: { customRules: { "/paddle/webhook": false } },
  plugins: [
    paddle({
      paddleClient: paddleSdk,
      webhookSecret: env.PADDLE_NOTIFICATION_WEBHOOK_SECRET,
      checkoutPage: "/checkout",
      createCustomerOnSignUp: false,
      subscription: { enabled: true, plans, prorationBillingMode: planChangeProration },
    }),
    // Must stay last: it sets cookies from server actions after the other plugins run.
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
