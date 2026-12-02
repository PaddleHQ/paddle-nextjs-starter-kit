"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  type ActionResult,
  cancelSubscription,
  pauseSubscription,
  resumeSubscription,
} from "@/app/dashboard/subscription/actions";
import { ConfirmDialog } from "@/components/dashboard/subscription/confirm-dialog";
import { Button } from "@/components/ui/button";
import type { SubscriptionDetails } from "@/lib/billing-mappers";
import { formatDate } from "@/lib/format";

type ActionKey = "pause" | "cancel" | "cancelNow" | "resume";

interface ActionConfig {
  button: string;
  title: string;
  description: string;
  confirmLabel: string;
  success: string;
  destructive?: boolean;
  run: (subscriptionId: string) => Promise<ActionResult>;
}

function actionConfigs(periodEnd: string | null): Record<ActionKey, ActionConfig> {
  const onDate = periodEnd ? ` on ${formatDate(periodEnd)}` : "";
  return {
    pause: {
      button: "Pause",
      title: "Pause subscription?",
      description: `Your subscription pauses at the end of the billing period${onDate}. You can undo this until then.`,
      confirmLabel: "Pause subscription",
      success: "Pause scheduled",
      run: pauseSubscription,
    },
    cancel: {
      button: "Cancel",
      title: "Cancel subscription?",
      description: `Your subscription ends at the end of the billing period${onDate}. You can undo this until then.`,
      confirmLabel: "Cancel subscription",
      success: "Cancellation scheduled",
      destructive: true,
      run: (id) => cancelSubscription(id, "next_billing_period"),
    },
    // Paddle only lets a paused subscription be canceled straight away.
    cancelNow: {
      button: "Cancel",
      title: "Cancel subscription now?",
      description: "Paused subscriptions can only be canceled straight away. This can't be undone.",
      confirmLabel: "Cancel now",
      success: "Subscription canceled",
      destructive: true,
      run: (id) => cancelSubscription(id, "immediately"),
    },
    resume: {
      button: "Resume",
      title: "Resume subscription?",
      description: "You'll be charged now and a new billing period starts today.",
      confirmLabel: "Resume subscription",
      success: "Subscription resumed",
      run: resumeSubscription,
    },
  };
}

function availableActions({ status, scheduledChange }: Pick<SubscriptionDetails, "status" | "scheduledChange">) {
  if (scheduledChange) return [];
  switch (status) {
    case "active":
    case "trialing":
      return ["pause", "cancel"] as const;
    case "paused":
      return ["resume", "cancelNow"] as const;
    case "past_due":
      return ["cancel"] as const;
    default:
      return [];
  }
}

export function SubscriptionActions({ subscription }: { subscription: SubscriptionDetails }) {
  const [isPending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState<ActionKey | null>(null);
  const configs = actionConfigs(subscription.nextPayment?.date ?? null);
  const actions = availableActions(subscription);
  if (actions.length === 0) return null;

  const current = confirming ? configs[confirming] : null;

  function confirm() {
    if (!current) return;
    setConfirming(null);
    startTransition(async () => {
      const result = await current.run(subscription.id);
      if (result.ok) toast.success(current.success);
      else toast.error(result.error);
    });
  }

  return (
    <div className="flex gap-3">
      {actions.map((key) => (
        <Button
          key={key}
          size="sm"
          variant="outline"
          className="border-border"
          disabled={isPending}
          onClick={() => setConfirming(key)}
        >
          {configs[key].button}
        </Button>
      ))}
      {current && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setConfirming(null)}
          title={current.title}
          description={current.description}
          confirmLabel={current.confirmLabel}
          destructive={current.destructive}
          onConfirm={confirm}
        />
      )}
    </div>
  );
}
