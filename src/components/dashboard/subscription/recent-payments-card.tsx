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
      <h3 className="text-lg leading-tight font-semibold">Recent payments</h3>
      {payments.length === 0 ? (
        <p className="pt-4 text-muted-foreground">No payments yet.</p>
      ) : (
        <ul className="mt-6 divide-y divide-border border-t border-border">
          {payments.map((payment) => (
            <li key={payment.id} className="flex items-center justify-between gap-4 py-4 last:pb-0">
              <div className="flex min-w-0 flex-col gap-2">
                <span className="text-sm text-muted-foreground">{formatDate(payment.date)}</span>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-medium">
                  <span>{payment.label}</span>
                  {payment.amount && <span>{formatMoney(payment.amount, payment.currencyCode)}</span>}
                  <StatusBadge status={payment.status} />
                </div>
              </div>
              {renderAction?.(payment)}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
