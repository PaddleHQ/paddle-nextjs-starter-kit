import type { ReactNode } from "react";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { dashboardCardClassName } from "@/components/dashboard/subscription/card-styles";
import { Card } from "@/components/ui/card";
import type { RecentPayment } from "@/lib/billing";
import { formatDate, formatMoney } from "@/lib/format";

interface Props {
  payments: RecentPayment[];
  renderAction?: (payment: RecentPayment) => ReactNode;
}

export function RecentPaymentsCard({ payments, renderAction }: Props) {
  return (
    <Card className={dashboardCardClassName}>
      <h3 className="border-b border-border pb-6 text-xl font-medium">Recent payments</h3>
      {payments.length === 0 ? (
        <p className="pt-6 text-base text-muted-foreground">No payments yet.</p>
      ) : (
        <ul>
          {payments.map((payment) => (
            <li key={payment.id} className="flex flex-col gap-4 border-b border-border py-6 last:border-b-0 last:pb-0">
              <span className="text-base leading-4 text-muted-foreground">{formatDate(payment.date)}</span>
              <div className="flex flex-wrap items-center justify-between gap-5">
                <div className="flex flex-wrap items-center gap-5">
                  <span className="text-base leading-4 font-semibold">{payment.label}</span>
                  {payment.amount && (
                    <span className="text-base leading-4 font-semibold">
                      {formatMoney(payment.amount, payment.currencyCode)}
                    </span>
                  )}
                  <StatusBadge status={payment.status} />
                </div>
                {renderAction?.(payment)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
