import type { ReactNode } from "react";
import { StatusBadge } from "@/components/dashboard/status-badge";
import type { SubscriptionDetails } from "@/lib/billing";
import { formatBillingCycle, formatDate, formatMoney } from "@/lib/format";

export function SubscriptionHeader({ subscription, actions }: { subscription: SubscriptionDetails; actions?: ReactNode }) {
  const { price } = subscription;
  return (
    <div className="flex flex-col items-start justify-between gap-6 sm:flex-row">
      <div className="flex flex-col gap-6">
        <h2 className="text-3xl leading-9 font-medium">{subscription.productName}</h2>
        <div className="flex flex-wrap items-center gap-6">
          {price.amount && (
            <div className="flex items-end gap-1">
              <span className="text-4xl leading-9 font-medium">{formatMoney(price.amount, price.currencyCode)}</span>
              <span className="text-sm leading-[14px] font-medium text-muted-foreground">
                {formatBillingCycle(price.cycle)}
              </span>
            </div>
          )}
          <StatusBadge status={subscription.status} />
        </div>
        {subscription.startedAt && (
          <p className="text-base leading-5 text-muted-foreground">Started {formatDate(subscription.startedAt)}</p>
        )}
      </div>
      {actions}
    </div>
  );
}
