import Link from "next/link";
import { Suspense } from "react";
import { getSession } from "@/lib/session";
import { AeroEditLogo } from "./aeroedit-logo";
import { DashboardLink } from "./dashboard-link";
import { FOCUS_RING } from "./focus-ring";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-[1160px] items-center gap-6 px-8">
        <Link href="/" className={`flex items-center rounded-sm ${FOCUS_RING}`}>
          <AeroEditLogo className="h-8 w-auto text-foreground" />
        </Link>
        <span className="hidden rounded-[6px] border border-input px-1.5 py-0.5 text-xs font-medium text-muted-foreground sm:inline">
          Demo
        </span>

        <div className="ml-auto flex items-center gap-2">
          {/* The session is read per request, so the rest of the page can still be prerendered. */}
          <Suspense fallback={<div className="h-10 w-[180px]" />}>
            <AccountActions />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

async function AccountActions() {
  const session = await getSession();
  if (session) {
    return (
      <DashboardLink className={`${PRIMARY_NAV_BUTTON} ${FOCUS_RING}`}>Dashboard</DashboardLink>
    );
  }
  return (
    <>
      <Link
        href="/login"
        className={`flex h-10 items-center rounded-[10px] px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground ${FOCUS_RING}`}
      >
        Log in
      </Link>
      <Link href="/signup" className={`${PRIMARY_NAV_BUTTON} ${FOCUS_RING}`}>
        Start free
      </Link>
    </>
  );
}

const PRIMARY_NAV_BUTTON =
  "flex h-10 items-center rounded-[10px] bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90";
