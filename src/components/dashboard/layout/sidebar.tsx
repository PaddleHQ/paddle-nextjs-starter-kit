"use client";

import { CreditCard, Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const sidebarItems = [
  { title: "Dashboard", icon: Home, href: "/dashboard" },
  { title: "Subscription", icon: CreditCard, href: "/dashboard/subscription" },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <nav className="flex grow flex-col items-start px-2 text-sm font-medium lg:px-4">
      <div className="w-full">
        {sidebarItems.map(({ title, icon: Icon, href }) => {
          const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className="flex items-center gap-3 rounded-xs px-4 py-3 text-base hover:bg-[#161d1d] aria-[current=page]:bg-[#161d1d] [&_svg]:text-[#4b4f4f] hover:[&_svg]:text-primary aria-[current=page]:[&_svg]:text-primary"
            >
              <Icon className="size-6" />
              {title}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
