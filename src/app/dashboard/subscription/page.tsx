import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { DashboardPageHeader } from "@/components/dashboard/layout/page-header";
import { ChangePlan } from "@/components/dashboard/subscription/change-plan";
import { ErrorCard } from "@/components/dashboard/subscription/error-card";
import { InvoiceButton } from "@/components/dashboard/subscription/invoice-button";
import { NextPaymentCard } from "@/components/dashboard/subscription/next-payment-card";
import { NoSubscriptionCard } from "@/components/dashboard/subscription/no-subscription-card";
import { RecentPaymentsCard } from "@/components/dashboard/subscription/recent-payments-card";
import { SubscriptionActions } from "@/components/dashboard/subscription/subscription-actions";
import { SubscriptionAlerts } from "@/components/dashboard/subscription/subscription-alerts";
import { SubscriptionHeader } from "@/components/dashboard/subscription/subscription-header";
import { UndoButton } from "@/components/dashboard/subscription/undo-button";
import { getPaymentMethod, getRecentPayments, getSubscriptionDetails } from "@/lib/billing";
import { requireSession } from "@/lib/session";

export const metadata: Metadata = { title: "Subscription | Aero Edit" };

export default function SubscriptionPage() {
  return (
    <>
      <DashboardPageHeader title="Subscription" />
      <Suspense fallback={<SubscriptionSkeleton />}>
        <SubscriptionContent />
      </Suspense>
    </>
  );
}

async function SubscriptionContent() {
  const { user } = await requireSession();

  let data;
  try {
    const [subscription, payments] = await Promise.all([getSubscriptionDetails(user.id), getRecentPayments()]);
    const paymentMethod = subscription?.nextPayment && payments[0] ? await getPaymentMethod(payments[0].id) : null;
    data = { subscription, payments, paymentMethod };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Couldn't load the subscription from Paddle", error);
    return <ErrorCard />;
  }

  const { subscription, payments, paymentMethod } = data;
  if (!subscription) return <NoSubscriptionCard />;

  return (
    <div className="flex flex-col gap-8">
      <SubscriptionHeader
        subscription={subscription}
        actions={
          <div className="flex flex-wrap gap-3">
            <ChangePlan subscription={subscription} />
            <SubscriptionActions subscription={subscription} />
          </div>
        }
      />
      <SubscriptionAlerts subscription={subscription} undo={<UndoButton subscriptionId={subscription.id} />} />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        {subscription.nextPayment && (
          <NextPaymentCard
            nextPayment={subscription.nextPayment}
            paymentMethod={paymentMethod}
            updatePaymentMethodUrl={subscription.updatePaymentMethodUrl}
          />
        )}
        <RecentPaymentsCard
          payments={payments}
          renderAction={(payment) => <InvoiceButton transactionId={payment.id} />}
        />
      </div>
    </div>
  );
}

function SubscriptionSkeleton() {
  return (
    <div className="flex flex-col gap-8" aria-busy="true" aria-label="Loading subscription">
      <div className="h-32 w-full max-w-md animate-pulse rounded-[10px] bg-skeleton" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="h-48 animate-pulse rounded-[10px] bg-skeleton" />
        <div className="h-48 animate-pulse rounded-[10px] bg-skeleton" />
      </div>
    </div>
  );
}
