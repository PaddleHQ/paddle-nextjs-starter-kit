import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InlineCheckout } from "@/components/checkout/inline-checkout";
import { findCatalogPrice, intervals, tiers } from "@/lib/catalog";
import { requireSession } from "@/lib/session";

export const metadata: Metadata = { title: "Checkout | Aero Edit" };

// Every catalog price gets a prerendered page. Any other ID is a 404, so checkout can't open for it.
// Until src/catalog.ts is filled in, that's one placeholder page that 404s, since Cache Components needs at least one.
export async function generateStaticParams() {
  const priceIds = new Set(tiers.flatMap((tier) => intervals.map((interval) => tier.prices[interval])));
  return [...priceIds].map((priceId) => ({ priceId }));
}

export default function CheckoutPage({ params }: PageProps<"/checkout/[priceId]">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 md:px-8 md:py-16">
      <Link
        href="/"
        className="flex w-fit items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        All plans
      </Link>
      {/* Params are read inside Suspense so the shell above can be prefetched for any price. */}
      <Suspense fallback={null}>
        <Checkout params={params} />
      </Suspense>
    </main>
  );
}

async function Checkout({ params }: Pick<PageProps<"/checkout/[priceId]">, "params">) {
  const { priceId } = await params;
  const match = findCatalogPrice(priceId);
  if (!match) notFound();
  // proxy.ts only checks for a cookie, so confirm the session before creating a transaction for it.
  await requireSession();
  // key: a new price means a new transaction, so start from a clean checkout rather than reuse state.
  return <InlineCheckout key={priceId} tier={match.tier} interval={match.interval} />;
}
