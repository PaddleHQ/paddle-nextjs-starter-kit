const SETUP_GUIDE = "https://developer.paddle.com/get-started/starter-kits/nextjs-saas?utm_source=dx&utm_medium=paddle-nextjs-starter-kit";

/** Shown in place of the plans until src/catalog.ts has real price IDs, so a fresh deploy explains itself. */
export function CatalogSetup() {
  return (
    <section
      aria-labelledby="catalog-setup-heading"
      className="mb-24 flex flex-col gap-4 rounded-[10px] border border-border p-6 text-base leading-normal md:p-8"
    >
      <h1 id="catalog-setup-heading" className="text-[22px] leading-tight font-semibold">
        Add your prices to start selling
      </h1>
      <p className="text-muted-foreground">These plans don&apos;t have Paddle prices yet. To show prices and open checkout:</p>
      <ol className="list-decimal space-y-2 pl-5">
        <li>Create a product for each plan in Paddle, with a monthly and a yearly price.</li>
        <li>
          Replace each <code className="font-mono text-sm">pri_REPLACE_ME</code> in{" "}
          <code className="font-mono text-sm">src/catalog.ts</code> with its Paddle price ID.
        </li>
        <li>Push the change to redeploy, or reload this page if you&apos;re running it locally.</li>
      </ol>
      <a href={SETUP_GUIDE} className="w-fit underline underline-offset-4">
        Read the setup guide
      </a>
    </section>
  );
}
