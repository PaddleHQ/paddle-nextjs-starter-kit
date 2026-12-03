import Link from "next/link";
import type { ReactNode } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { SubscriptionDetails } from "@/lib/billing";
import { formatDate } from "@/lib/format";
import { type SubscriptionAlertKind, subscriptionAlerts } from "@/lib/subscription-state";
import { cn } from "@/lib/utils";

export function SubscriptionAlerts({ subscription, undo }: { subscription: SubscriptionDetails; undo?: ReactNode }) {
  const alerts = subscriptionAlerts(subscription);
  if (alerts.length === 0) return null;
  return (
    <div className="flex flex-col gap-4">
      {alerts.map((kind) => (
        <SubscriptionAlert key={kind} kind={kind} subscription={subscription} undo={undo} />
      ))}
    </div>
  );
}

function SubscriptionAlert({
  kind,
  subscription,
  undo,
}: {
  kind: SubscriptionAlertKind;
  subscription: SubscriptionDetails;
  undo?: ReactNode;
}) {
  switch (kind) {
    case "canceled":
      return (
        <AlertWithAction
          title={subscription.canceledAt ? `Canceled on ${formatDate(subscription.canceledAt)}` : "Canceled"}
          description="This subscription is no longer active."
          action={
            <Button asChild size="sm" variant="secondary">
              <Link href="/">View plans</Link>
            </Button>
          }
        />
      );
    case "past_due":
      return (
        <AlertWithAction
          destructive
          title="Payment failed"
          description="We couldn't take your last payment. Update your payment method to keep your subscription."
          action={
            subscription.updatePaymentMethodUrl && (
              <Button asChild size="sm" variant="secondary">
                <a href={subscription.updatePaymentMethodUrl} target="_blank" rel="noopener noreferrer">
                  Update payment method
                </a>
              </Button>
            )
          }
        />
      );
    case "scheduled": {
      const change = subscription.scheduledChange;
      if (!change) return null;
      const verb = change.action === "pause" ? "Pauses" : "Cancels";
      return (
        <AlertWithAction
          title={`${verb} on ${formatDate(change.effectiveAt)}`}
          description="You keep access until then."
          action={undo}
        />
      );
    }
    case "paused":
      return (
        <AlertWithAction
          title={subscription.pausedAt ? `Paused since ${formatDate(subscription.pausedAt)}` : "Paused"}
          description="You won't be charged while your subscription is paused."
        />
      );
  }
}

function AlertWithAction({
  title,
  description,
  action,
  destructive = false,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  destructive?: boolean;
}) {
  return (
    <Alert
      variant={destructive ? "destructive" : "default"}
      className={cn(
        "flex flex-wrap items-center justify-between gap-4 rounded-[10px] px-5 py-4",
        destructive ? "border-destructive/40 bg-transparent" : "border-transparent bg-muted",
      )}
    >
      <div>
        <AlertTitle>{title}</AlertTitle>
        <AlertDescription>{description}</AlertDescription>
      </div>
      {action}
    </Alert>
  );
}
