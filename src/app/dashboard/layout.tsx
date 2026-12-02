import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { DashboardGradient } from "@/components/dashboard/layout/dashboard-gradient";
import { Sidebar } from "@/components/dashboard/layout/sidebar";
import { SidebarUserInfo } from "@/components/dashboard/layout/sidebar-user-info";
import { Toaster } from "@/components/ui/sonner";
import "./dashboard.css";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <>
      <div className="relative grid min-h-screen w-full overflow-hidden md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <DashboardGradient />
        <aside className="relative hidden border-r md:block">
          <div className="flex h-full flex-col gap-2">
            <div className="flex items-center pt-8 pb-10 pl-6">
              <Link href="/" className="flex items-center gap-2 font-semibold">
                <Image src="/assets/icons/logo/aeroedit-icon.svg" alt="AeroEdit" width={41} height={41} />
              </Link>
            </div>
            <div className="flex grow flex-col">
              <Sidebar />
              <Suspense>
                <SidebarUserInfo />
              </Suspense>
            </div>
          </div>
        </aside>
        <main className="flex flex-col gap-6 p-4 lg:gap-8 lg:p-8">{children}</main>
      </div>
      {/* Outside the grid: Sonner's <section> would otherwise take a grid row and shorten the sidebar. */}
      <Toaster />
    </>
  );
}
