import Link from "next/link";
import type { ReactNode } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { SubscriptionDetails } from "@/lib/billing";
import { formatDate } from "@/lib/format";

export function SubscriptionAlerts({ subscription, undo }: { subscription: SubscriptionDetails; undo?: ReactNode }) {
  const { status, scheduledChange } = subscription;

  if (status === "canceled") {
    return (
      <AlertWithAction
        title={subscription.canceledAt ? `Canceled on ${formatDate(subscription.canceledAt)}` : "Canceled"}
        description="This subscription is no longer active."
        action={
          <Button asChild size="sm" variant="outline" className="border-border">
            <Link href="/">View plans</Link>
          </Button>
        }
      />
    );
  }

  if (status === "past_due") {
    return (
      <AlertWithAction
        destructive
        title="Payment failed"
        description="We couldn't take your last payment. Update your payment method to keep your subscription."
        action={
          subscription.updatePaymentMethodUrl && (
            <Button asChild size="sm" variant="outline" className="border-border">
              <a href={subscription.updatePaymentMethodUrl} target="_blank" rel="noopener noreferrer">
                Update payment method
              </a>
            </Button>
          )
        }
      />
    );
  }

  if (scheduledChange?.action === "pause" || scheduledChange?.action === "cancel") {
    const verb = scheduledChange.action === "pause" ? "Pauses" : "Cancels";
    return (
      <AlertWithAction
        title={`${verb} on ${formatDate(scheduledChange.effectiveAt)}`}
        description="You keep access until then."
        action={undo}
      />
    );
  }

  if (status === "paused") {
    return (
      <AlertWithAction
        title={subscription.pausedAt ? `Paused since ${formatDate(subscription.pausedAt)}` : "Paused"}
        description="You won't be charged while your subscription is paused."
      />
    );
  }

  return null;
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
    <Alert variant={destructive ? "destructive" : "default"} className="flex items-center justify-between gap-4 bg-background/50">
      <div>
        <AlertTitle>{title}</AlertTitle>
        <AlertDescription>{description}</AlertDescription>
      </div>
      {action}
    </Alert>
  );
}
