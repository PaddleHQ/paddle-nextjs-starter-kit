"use client";

import { CreditCard, Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FOCUS_RING } from "@/components/site/focus-ring";

const sidebarItems = [
  { title: "Dashboard", icon: Home, href: "/dashboard" },
  { title: "Subscription", icon: CreditCard, href: "/dashboard/subscription" },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-1">
      {sidebarItems.map(({ title, icon: Icon, href }) => {
        const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex h-10 items-center gap-3 rounded-[10px] px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground ${FOCUS_RING}`}
          >
            <Icon aria-hidden strokeWidth={1.75} className="size-4" />
            {title}
          </Link>
        );
      })}
    </nav>
  );
}
