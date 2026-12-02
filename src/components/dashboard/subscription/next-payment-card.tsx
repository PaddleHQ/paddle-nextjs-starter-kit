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
      <div className="flex flex-col gap-6 border-b border-border pb-6">
        <h3 className="text-xl font-medium">Next payment</h3>
        <p className="flex flex-wrap items-end gap-1">
          <span className="text-xl leading-5 font-medium text-primary">
            {formatMoney(nextPayment.amount, nextPayment.currencyCode)}
          </span>
          <span className="text-base leading-4 text-muted-foreground">due</span>
          <span className="text-base leading-4 font-semibold text-primary">{formatDate(nextPayment.date)}</span>
        </p>
      </div>
      {paymentMethod && (
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-4">
            <span className="text-base leading-4 text-muted-foreground">Payment method</span>
            <span className="text-base leading-4 font-semibold">{describePaymentMethod(paymentMethod)}</span>
          </div>
          {updatePaymentMethodUrl && (
            <Button asChild size="sm" variant="outline" className="border-border">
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
