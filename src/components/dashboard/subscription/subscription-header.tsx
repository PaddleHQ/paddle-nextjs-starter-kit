import type { ReactNode } from "react";
import { StatusBadge } from "@/components/dashboard/status-badge";
import type { SubscriptionDetails } from "@/lib/billing";
import { formatBillingCycle, formatDate, formatMoney } from "@/lib/format";

export function SubscriptionHeader({ subscription, actions }: { subscription: SubscriptionDetails; actions?: ReactNode }) {
  const { price } = subscription;
  return (
    <div className="flex flex-col items-start justify-between gap-6 sm:flex-row">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-[22px] leading-tight font-semibold">{subscription.productName}</h2>
          <StatusBadge status={subscription.status} />
        </div>
        {price.amount && (
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-display text-[56px] leading-none font-medium tracking-[-0.03em]">
              {formatMoney(price.amount, price.currencyCode)}
            </span>
            <span className="text-base text-muted-foreground">{formatBillingCycle(price.cycle)}</span>
          </p>
        )}
        {subscription.startedAt && (
          <p className="text-sm text-muted-foreground">Started {formatDate(subscription.startedAt)}</p>
        )}
      </div>
      {actions}
    </div>
  );
}
