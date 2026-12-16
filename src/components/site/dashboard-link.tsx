"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** The header's way into the dashboard, hidden once you're in it, where the sidebar takes over. */
export function DashboardLink({ className, children }: { className: string; children: ReactNode }) {
  if (usePathname().startsWith("/dashboard")) return null;
  return (
    <Link href="/dashboard" className={className}>
      {children}
    </Link>
  );
}
