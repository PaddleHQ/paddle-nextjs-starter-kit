"use client";

import { cn } from "cn";
import type { Interval } from "@/lib/catalog";

const OPTIONS: { interval: Interval; label: string }[] = [
  { interval: "month", label: "Monthly" },
  { interval: "year", label: "Yearly" },
];

export function BillingToggle({ value, onChange }: { value: Interval; onChange: (interval: Interval) => void }) {
  return (
    <div role="group" aria-label="Billing period" className="inline-flex gap-0.5 rounded-[10px] bg-segmented-track p-1">
      {OPTIONS.map(({ interval, label }) => (
        <button
          key={interval}
          type="button"
          aria-pressed={value === interval}
          onClick={() => onChange(interval)}
          className={cn(
            "h-10 cursor-pointer rounded-[8px] px-[18px] text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
            value === interval ? "bg-foreground text-background" : "text-foreground",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
