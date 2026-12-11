---
name: gate-features
description: Restrict a page, component, server action or API route to paying users or to specific plans. Use when adding a paid feature, a plan limit, or anything that should depend on the user's subscription.
---

# Gate features by plan

Access comes from one function: `getEntitlements(userId)` in `src/lib/entitlements.ts`. It reads the user's subscription row, which Paddle webhooks keep up to date, and returns:

```ts
{
  hasAccess: boolean;        // true for active, trialing and past_due
  plan: Tier | null;         // the tier from src/catalog.ts
  interval: "month" | "year" | null;
  status: string | null;     // the Paddle subscription status
  subscriptionId: string | null;
  features: string[];        // the tier's features, or [] without access
}
```

Don't query the `subscription` table yourself, and don't call the Paddle API to decide access. The table can hold several rows per user, and `getEntitlements` already picks the right one.

## In a server component

```tsx
import { getEntitlements } from "@/lib/entitlements";
import { requireSession } from "@/lib/session";

export async function ExportPanel() {
  const { user } = await requireSession();
  const entitlements = await getEntitlements(user.id);
  if (!entitlements.hasAccess) return <UpgradePrompt />;
  // ...
}
```

The app uses Cache Components (`cacheComponents: true`), so anything that reads the session must render inside a `<Suspense>` boundary. See `src/app/dashboard/page.tsx` and `src/components/dashboard/plan-card.tsx`.

## In a server action or route handler

Check again on the server, even if the UI hides the button:

```ts
"use server";
export async function exportProject(projectId: string) {
  const { user } = await requireSession();
  const { hasAccess, plan } = await getEntitlements(user.id);
  if (!hasAccess || plan.id === "starter") return { ok: false, error: "Upgrade to Pro to export." };
  // ...
}
```

`requireSession()` is required in every protected page and action. `src/proxy.ts` only checks that a session cookie exists, which a forged or expired cookie passes.

## Gate on the plan, not the feature text

`features` are the strings shown on the pricing page. Rewording one would silently change who has access. Gate on `plan.id`, which matches the `id` values in `src/catalog.ts`.

For limits such as seats or projects, add a typed field to the `Tier` interface in `src/lib/catalog.ts` (for example `maxProjects: number`) and fill it in for each tier in `src/catalog.ts`. Then read `entitlements.plan.maxProjects`.

## Status rules

- `past_due` keeps access, so a failed renewal doesn't lock someone out while Paddle retries the payment. To revoke it, remove `past_due` from `ACCESS_STATUSES` in `src/lib/resolve-entitlements.ts` and update its tests.
- `paused` and `canceled` have no access.
- A plan removed from `src/catalog.ts` has no access, whatever its status.

## Run code when access changes

To do something when access is granted or revoked, such as provisioning a workspace or sending an email, use the plugin's `onGrantAccess` and `onRevokeAccess` callbacks. The `extend-billing` skill shows where.

## Verify

Add cases to `src/lib/resolve-entitlements.test.ts` if you change the rules, then run `pnpm test` and `pnpm build`.
