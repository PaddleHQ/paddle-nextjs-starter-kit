import { FOCUS_RING } from "./focus-ring";
import { ThemeToggle } from "./theme-toggle";

// Logos render in the text colour through a mask, so one SVG works in both themes. Width is at 24px tall.
const BUILT_WITH = [
  { href: "https://www.paddle.com?utm_source=dx&utm_medium=paddle-nextjs-starter-kit", label: "Paddle", logo: "/assets/icons/logo/paddle-logo.svg", width: 81 },
  { href: "https://tailwindcss.com", label: "Tailwind CSS", logo: "/assets/icons/logo/tailwind-logo.svg", width: 194 },
  { href: "https://www.better-auth.com", label: "Better Auth", logo: "/assets/icons/logo/better-auth-logo.svg", width: 156 },
  { href: "https://orm.drizzle.team", label: "Drizzle", logo: "/assets/icons/logo/drizzle-logo.svg", width: 161 },
  { href: "https://nextjs.org", label: "Next.js", logo: "/assets/icons/logo/nextjs-logo.svg", width: 120 },
  { href: "https://ui.shadcn.com", label: "shadcn/ui", logo: "/assets/icons/logo/shadcn-logo.svg", width: 103 },
];

const FOOTER_LINKS = [
  { href: "https://developer.paddle.com?utm_source=dx&utm_medium=paddle-nextjs-starter-kit", label: "Docs" },
  { href: "https://github.com/PaddleHQ/paddle-nextjs-starter-kit/releases", label: "Changelog" },
  { href: "https://www.paddle.com/legal/terms", label: "Terms" },
  { href: "https://www.paddle.com/legal/privacy", label: "Privacy" },
];

export function SiteFooter() {
  return (
    <footer className="mt-24">
      <section aria-labelledby="built-with" className="mx-auto flex max-w-[1160px] flex-col items-center gap-6 px-8 pb-20">
        <h2 id="built-with" className="text-sm text-muted-foreground">
          Built with
        </h2>
        <ul className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
          {BUILT_WITH.map(({ href, label, logo, width }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex h-8 items-center rounded-sm text-[22px] font-semibold tracking-[-0.01em] text-muted-foreground transition-colors hover:text-foreground ${FOCUS_RING}`}
              >
                {logo ? <Wordmark src={logo} label={label} width={width} height={24} /> : label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-[1160px] flex-col gap-6 px-8 py-10 text-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2">
            <p className="font-medium">Aero Edit, a Paddle demo brand</p>
            <a
              href="https://www.paddle.com?utm_source=dx&utm_medium=paddle-nextjs-starter-kit"
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-2 self-start rounded-sm text-muted-foreground transition-colors hover:text-foreground ${FOCUS_RING}`}
            >
              Payments powered by
              <Wordmark src="/assets/icons/logo/paddle-logo.svg" label="Paddle" width={54} height={16} />
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <nav aria-label="Footer" className="flex gap-6">
              {FOOTER_LINKS.map(({ href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`rounded-sm text-muted-foreground transition-colors hover:text-foreground ${FOCUS_RING}`}
                >
                  {label}
                </a>
              ))}
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}

function Wordmark({ src, label, width, height }: { src: string; label: string; width: number; height: number }) {
  return (
    <span
      role="img"
      aria-label={label}
      className="block bg-current"
      style={{ width, height, mask: `url(${src}) center / contain no-repeat` }}
    />
  );
}
