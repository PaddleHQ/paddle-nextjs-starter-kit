import Link from "next/link";
import { dashboardCardClassName } from "@/components/dashboard/subscription/card-styles";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function NoSubscriptionCard() {
  return (
    <Card className={cn(dashboardCardClassName, "max-w-md gap-2")}>
      <h2 className="text-xl font-medium">No subscription yet</h2>
      <p className="text-base leading-6 text-muted-foreground">Choose a plan and your subscription will show up here.</p>
      <Button asChild size="sm" variant="outline" className="mt-4 w-fit border-border">
        <Link href="/">View plans</Link>
      </Button>
    </Card>
  );
}
