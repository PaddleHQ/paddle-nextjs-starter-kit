import { PricingTable } from "@/components/pricing/pricing-table";
import { catalog } from "@/lib/catalog";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-[1160px] px-8">
      <PricingTable
        tiers={catalog.tiers}
        heading={
          <h1 className="font-display text-[clamp(56px,7.6vw,100px)] leading-none font-semibold tracking-[-0.03em]">
            Powerful design tools.
            <br />
            Simple pricing.
          </h1>
        }
        intro={
          <p>Plans for teams of every size, from start-up to enterprise. Change plan whenever your team does.</p>
        }
      />
    </main>
  );
}
