import { Check, CircleMinus, Clock4, Pause, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const statuses: Record<string, { label: string; icon: LucideIcon; className?: string }> = {
  active: { label: "Active", icon: Check },
  paid: { label: "Paid", icon: Check },
  completed: { label: "Completed", icon: Check },
  trialing: { label: "Trialing", icon: Clock4 },
  paused: { label: "Paused", icon: Pause, className: "text-muted-foreground" },
  past_due: { label: "Past due", icon: Clock4, className: "border-destructive/40 text-destructive" },
  canceled: { label: "Canceled", icon: CircleMinus, className: "text-muted-foreground" },
};

export function StatusBadge({ status }: { status: string }) {
  const known = statuses[status];
  const Icon = known?.icon;
  return (
    <span
      className={cn(
        "flex w-fit items-center gap-1.5 rounded-[6px] border border-input px-2 py-1 text-xs leading-none font-medium text-nowrap",
        known?.className,
      )}
    >
      {Icon && <Icon aria-hidden strokeWidth={1.75} className="size-3.5" />}
      {known?.label ?? status}
    </span>
  );
}
