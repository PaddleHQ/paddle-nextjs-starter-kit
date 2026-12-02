import { Check, CircleMinus, Clock4, Pause, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// Full class names, not built from the colour, so Tailwind can see them.
const statuses: Record<string, { label: string; icon: LucideIcon; className: string }> = {
  active: { label: "Active", icon: Check, className: "text-[#25F497]" },
  paid: { label: "Paid", icon: Check, className: "text-[#25F497]" },
  completed: { label: "Completed", icon: Check, className: "text-[#25F497]" },
  trialing: { label: "Trialing", icon: Clock4, className: "text-[#E0E0EB]" },
  paused: { label: "Paused", icon: Pause, className: "text-[#F79636]" },
  past_due: { label: "Past due", icon: Clock4, className: "text-[#F42566]" },
  canceled: { label: "Canceled", icon: CircleMinus, className: "text-[#797C7C]" },
};

export function StatusBadge({ status }: { status: string }) {
  const known = statuses[status];
  const Icon = known?.icon;
  return (
    <div
      className={cn(
        "flex w-fit items-center gap-2 rounded-xs border border-border px-2 py-1 text-sm text-nowrap",
        known?.className,
      )}
    >
      {Icon && <Icon className="size-4" aria-hidden />}
      {known?.label ?? status}
    </div>
  );
}
