import { Check } from "lucide-react";
import Link from "next/link";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getEntitlements } from "@/lib/entitlements";
import { requireSession } from "@/lib/session";

export async function PlanCard() {
  const { user } = await requireSession();
  const entitlements = await getEntitlements(user.id);
  const { plan, status } = entitlements;

  return (
    <Card className="items-start gap-6 p-6">
      <div className="flex w-full flex-wrap items-center justify-between gap-3 border-b border-border pb-6">
        <h2 className="text-[22px] leading-tight font-semibold">{plan ? plan.name : "No active plan"}</h2>
        {plan && status && <StatusBadge status={status} />}
      </div>
      {entitlements.hasAccess ? (
        <ul className="flex flex-col gap-3 text-[15px]">
          {entitlements.features.map((feature) => (
            <li key={feature} className="flex items-start gap-3">
              <Check aria-hidden strokeWidth={1.75} className="mt-0.5 size-4 shrink-0" />
              {feature}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">
          {plan ? `Your ${plan.name} plan is ${status?.replace("_", " ")}.` : "Choose a plan to unlock Aero Edit's features."}
        </p>
      )}
      <Button asChild size="sm" variant="secondary">
        {plan ? <Link href="/dashboard/subscription">Manage subscription</Link> : <Link href="/">View plans</Link>}
      </Button>
    </Card>
  );
}

export function PlanCardSkeleton() {
  return <div className="h-48 animate-pulse rounded-[10px] bg-skeleton" aria-busy="true" aria-label="Loading your plan" />;
}
