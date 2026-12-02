import { dashboardCardClassName } from "@/components/dashboard/subscription/card-styles";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function ErrorCard() {
  return (
    <Card className={cn(dashboardCardClassName, "max-w-md gap-2")} role="alert">
      <h2 className="text-xl font-medium">We couldn&apos;t load your subscription</h2>
      <p className="text-base leading-6 text-muted-foreground">Something went wrong. Please try again later.</p>
    </Card>
  );
}
