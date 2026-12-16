import { cn } from "cn";
import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props extends ComponentProps<"input"> {
  id: string;
  label: string;
  /** Shown under the input and read out with it, for rules the value has to meet. */
  hint?: string;
}

export function AuthField({ id, label, hint, className, ...props }: Props) {
  const hintId = hint ? `${id}-hint` : undefined;
  return (
    <div className="grid w-full max-w-sm items-center gap-1.5">
      <Label className="leading-5 text-muted-foreground" htmlFor={id}>
        {label}
      </Label>
      <Input
        id={id}
        name={id}
        aria-describedby={hintId}
        className={cn("h-12 rounded-[10px] border-input", className)}
        {...props}
      />
      {hint && (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}
