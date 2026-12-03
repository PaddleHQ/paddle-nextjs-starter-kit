import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { WaitForPlan } from "@/components/checkout/wait-for-plan";
import { Button } from "@/components/ui/button";
import { getEntitlements } from "@/lib/entitlements";
import { hasPaid } from "@/lib/payment";
import { requireSession } from "@/lib/session";

export const metadata: Metadata = { title: "Your subscription | Aero Edit" };

export default function CheckoutSuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col items-center gap-6 px-4 py-24 text-center">
      <Suspense fallback={<FinishingUp>We’re confirming your payment.</FinishingUp>}>
        <PlanStatus searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function PlanStatus({ searchParams }: Pick<PageProps<"/checkout/success">, "searchParams">) {
  const { user } = await requireSession();
  const entitlements = await getEntitlements(user.id);

  if (!entitlements.hasAccess) {
    // Anyone signed in can open this URL, so check the transaction checkout sent us before saying they've paid.
    const { transaction } = await searchParams;
    if (!(await hasPaid(user.id, typeof transaction === "string" ? transaction : undefined))) return <NoPayment />;

    // Paddle redirects here as soon as payment succeeds, usually a few seconds before the webhook that activates the plan.
    return (
      <WaitForPlan>
        <FinishingUp>Payment received. We’re activating your plan, which usually takes a few seconds.</FinishingUp>
      </WaitForPlan>
    );
  }

  const { plan, interval } = entitlements;
  return (
    <>
      <h1 className="text-3xl font-medium">You’re on {plan.name}</h1>
      <p className="text-muted-foreground">
        Your {interval && BILLING_LABELS[interval]} subscription is active. A receipt is on its way to {user.email}.
      </p>
      <Button asChild>
        <Link href="/dashboard">Go to your dashboard</Link>
      </Button>
    </>
  );
}

const BILLING_LABELS = { month: "monthly", year: "yearly" } as const;

function FinishingUp({ children }: { children: ReactNode }) {
  return (
    <>
      <h1 className="text-3xl font-medium">Finishing up…</h1>
      <p className="text-muted-foreground" role="status">
        {children}
      </p>
    </>
  );
}

function NoPayment() {
  return (
    <>
      <h1 className="text-3xl font-medium">We couldn’t find a payment</h1>
      <p className="text-muted-foreground">
        If you’ve just paid, you’ll get a receipt by email and your plan will appear on your dashboard within a few
        minutes. Otherwise, choose a plan to get started.
      </p>
      <Button asChild>
        <Link href="/">See plans</Link>
      </Button>
      <Link href="/dashboard" className="text-sm underline underline-offset-4">
        Go to your dashboard
      </Link>
    </>
  );
}
