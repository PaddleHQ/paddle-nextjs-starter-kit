import { dashboardCardClassName } from "@/components/dashboard/subscription/card-styles";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { PaymentMethod, SubscriptionDetails } from "@/lib/billing";
import { formatDate, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

interface Props {
  nextPayment: NonNullable<SubscriptionDetails["nextPayment"]>;
  paymentMethod: PaymentMethod | null;
  updatePaymentMethodUrl: string | null;
}

export function NextPaymentCard({ nextPayment, paymentMethod, updatePaymentMethodUrl }: Props) {
  return (
    <Card className={cn(dashboardCardClassName, "gap-6")}>
      <div className={cn("flex flex-col gap-4", paymentMethod && "border-b border-border pb-6")}>
        <h3 className="text-lg leading-tight font-semibold">Next payment</h3>
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-display text-[32px] leading-none font-medium tracking-[-0.02em]">
            {formatMoney(nextPayment.amount, nextPayment.currencyCode)}
          </span>
          <span className="text-muted-foreground">due {formatDate(nextPayment.date)}</span>
        </p>
      </div>
      {paymentMethod && (
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-1">
            <span className="text-sm text-muted-foreground">Payment method</span>
            <span className="font-medium">{describePaymentMethod(paymentMethod)}</span>
          </div>
          {updatePaymentMethodUrl && (
            <Button asChild size="sm" variant="secondary">
              <a href={updatePaymentMethodUrl} target="_blank" rel="noopener noreferrer">
                Update
              </a>
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}

function describePaymentMethod({ type, last4 }: PaymentMethod) {
  if (last4) return `Card •••• ${last4}`;
  const name = type.replaceAll("_", " ");
  return name.charAt(0).toUpperCase() + name.slice(1);
}
