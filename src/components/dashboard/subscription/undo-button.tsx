"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { undoScheduledChange } from "@/app/dashboard/subscription/actions";
import { Button } from "@/components/ui/button";

export function UndoButton({ subscriptionId }: { subscriptionId: string }) {
  const [isPending, startTransition] = useTransition();

  function undo() {
    startTransition(async () => {
      const result = await undoScheduledChange(subscriptionId);
      if (result.ok) toast.success("Your subscription will continue");
      else toast.error(result.error);
    });
  }

  return (
    <Button size="sm" variant="outline" className="border-border" disabled={isPending} onClick={undo}>
      Undo
    </Button>
  );
}
