import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { CountryProvider } from "@/components/pricing/country-context";
import { LocalizationBanner } from "@/components/pricing/localization-banner";
import { SiteShell } from "@/components/site/site-shell";
import { THEME_INIT_SCRIPT } from "@/components/site/theme";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["500", "600"],
});

export const metadata: Metadata = {
  title: "Aero Edit",
  description:
    "Aero Edit is a demo design-tool brand run by Paddle. Plans for teams of every size, from start-up to enterprise.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The head script sets data-theme before React hydrates, so the server's <html> attributes won't match.
    <html lang="en" className={`${instrumentSans.variable} ${bricolage.variable} min-h-full`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full font-sans antialiased">
        <CountryProvider>
          <LocalizationBanner />
          <SiteShell>{children}</SiteShell>
        </CountryProvider>
      </body>
    </html>
  );
}
