"use client";

import { cn } from "cn";
import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";
import { applyChoice, readChoice, setThemeAttribute, subscribeToChoice, type ThemeChoice } from "./theme";

const OPTIONS: { value: ThemeChoice; label: string; Icon: LucideIcon }[] = [
  { value: "system", label: "System theme", Icon: Monitor },
  { value: "light", label: "Light theme", Icon: Sun },
  { value: "dark", label: "Dark theme", Icon: Moon },
];

export function ThemeToggle() {
  // The server can't know the saved choice, so nothing is pressed until the browser reads it.
  const choice = useSyncExternalStore(subscribeToChoice, readChoice, () => null);

  // Another tab changing the theme only updates storage, so apply it to this page too.
  useEffect(() => {
    if (choice) setThemeAttribute(choice);
  }, [choice]);

  return (
    <div role="group" aria-label="Theme" className="inline-flex gap-0.5 rounded-[10px] bg-segmented-track p-1">
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          aria-label={label}
          aria-pressed={choice === value}
          title={label}
          onClick={() => applyChoice(value)}
          className={cn(
            "flex size-8 cursor-pointer items-center justify-center rounded-[8px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
            choice === value ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Icon aria-hidden className="size-4" strokeWidth={1.75} />
        </button>
      ))}
    </div>
  );
}
