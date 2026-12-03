"use client";

import { Download } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { getInvoiceUrl } from "@/app/dashboard/subscription/actions";
import { Button } from "@/components/ui/button";

export function InvoiceButton({ transactionId }: { transactionId: string }) {
  const [isPending, startTransition] = useTransition();

  function download() {
    startTransition(async () => {
      const result = await getInvoiceUrl(transactionId);
      // An attachment URL downloads without leaving the page; a new tab opened after an await gets popup-blocked.
      if (result.ok) window.location.assign(result.url);
      else toast.error(result.error);
    });
  }

  return (
    <Button size="sm" variant="secondary" disabled={isPending} onClick={download}>
      <Download aria-hidden strokeWidth={1.75} className="size-4" />
      Invoice
    </Button>
  );
}
