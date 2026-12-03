import { Suspense } from "react";
import { Sidebar } from "@/components/dashboard/layout/sidebar";
import { SidebarUserInfo } from "@/components/dashboard/layout/sidebar-user-info";
import { Toaster } from "@/components/ui/sonner";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <>
      <div className="mx-auto grid min-h-[60vh] w-full max-w-[1160px] items-start gap-x-12 px-8 pt-10 md:grid-cols-[200px_minmax(0,1fr)] md:pt-16">
        {/* Sticks below the site header, which is 4rem tall. */}
        <aside className="sticky top-24 hidden flex-col gap-6 md:flex">
          <Sidebar />
          <Suspense>
            <SidebarUserInfo />
          </Suspense>
        </aside>
        <main className="flex min-w-0 flex-col gap-8">{children}</main>
      </div>
      <Toaster />
    </>
  );
}
