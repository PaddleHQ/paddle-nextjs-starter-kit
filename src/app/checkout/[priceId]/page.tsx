import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { InlineCheckout } from "@/components/checkout/inline-checkout";
import { catalog, findCatalogPrice, intervals } from "@/lib/catalog";
import { requireSession } from "@/lib/session";

export const metadata: Metadata = { title: "Checkout | AeroEdit" };

// Every catalog price gets a prerendered page. Any other ID is a 404, so checkout can't open for it.
export async function generateStaticParams() {
  return catalog.tiers.flatMap((tier) => intervals.map((interval) => ({ priceId: tier.prices[interval] })));
}

export default async function CheckoutPage({ params }: PageProps<"/checkout/[priceId]">) {
  const { priceId } = await params;
  const match = findCatalogPrice(priceId);
  if (!match) notFound();

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 md:px-8 md:py-16">
      <Link
        href="/pricing"
        className="flex w-fit items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        All plans
      </Link>
      <Suspense fallback={null}>
        <SignedInCheckout>
          {/* key: a new price means a new transaction, so start from a clean checkout rather than reuse state. */}
          <InlineCheckout key={priceId} tier={match.tier} interval={match.interval} />
        </SignedInCheckout>
      </Suspense>
    </main>
  );
}

// proxy.ts only checks for a cookie, so confirm the session before creating a transaction for it.
async function SignedInCheckout({ children }: { children: ReactNode }) {
  await requireSession();
  return children;
}
