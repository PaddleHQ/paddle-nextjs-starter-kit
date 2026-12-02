import { Check } from "lucide-react";
import Link from "next/link";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getEntitlements } from "@/lib/entitlements";
import { requireSession } from "@/lib/session";

export async function PlanCard() {
  const { user } = await requireSession();
  const entitlements = await getEntitlements(user.id);
  const { plan, status } = entitlements;

  return (
    <Card className="gap-0 border-border bg-background/50 p-6 backdrop-blur-[24px]">
      <CardHeader className="p-0">
        <CardTitle className="flex items-center justify-between gap-4 border-b border-border pb-6">
          <span className="text-xl font-medium">{plan ? plan.name : "No active plan"}</span>
          {plan && status && <StatusBadge status={status} />}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-6 p-0 pt-6">
        {entitlements.hasAccess ? (
          <ul className="flex flex-col gap-2 text-sm">
            {entitlements.features.map((feature) => (
              <li key={feature} className="flex items-center gap-2">
                <Check className="size-4 text-primary" aria-hidden />
                {feature}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            {plan
              ? `Your ${plan.name} plan is ${status?.replace("_", " ")}.`
              : "Choose a plan to unlock AeroEdit's features."}
          </p>
        )}
        <Button asChild size="sm" variant="outline" className="border-border">
          {plan ? (
            <Link href="/dashboard/subscription">Manage subscription</Link>
          ) : (
            <Link href="/">View plans</Link>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

export function PlanCardSkeleton() {
  return <Card className="h-48 animate-pulse border-border bg-background/50 p-6 backdrop-blur-[24px]" />;
}
