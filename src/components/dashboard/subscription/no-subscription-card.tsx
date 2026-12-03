import Link from "next/link";
import { dashboardCardClassName } from "@/components/dashboard/subscription/card-styles";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function NoSubscriptionCard() {
  return (
    <Card className={cn(dashboardCardClassName, "max-w-md gap-2")}>
      <h2 className="text-[22px] leading-tight font-semibold">No subscription yet</h2>
      <p className="text-muted-foreground">Choose a plan and your subscription will show up here.</p>
      <Button asChild size="sm" variant="secondary" className="mt-4 w-fit">
        <Link href="/">View plans</Link>
      </Button>
    </Card>
  );
}
