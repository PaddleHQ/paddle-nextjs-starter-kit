import { Menu } from "lucide-react";
import { Suspense } from "react";
import { Sidebar } from "@/components/dashboard/layout/sidebar";
import { SidebarUserInfo } from "@/components/dashboard/layout/sidebar-user-info";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function MobileSidebar() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="secondary" size="icon" className="shrink-0 md:hidden" aria-label="Open navigation menu">
          <Menu aria-hidden strokeWidth={1.75} className="size-4" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="flex flex-col justify-between gap-6 px-4 pt-14 pb-6">
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <Sidebar />
        <Suspense>
          <SidebarUserInfo />
        </Suspense>
      </SheetContent>
    </Sheet>
  );
}
