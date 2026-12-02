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
        <Button variant="ghost" size="icon" className="shrink-0 md:hidden" aria-label="Open navigation menu">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="flex flex-col pt-12">
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <Sidebar />
        <Suspense>
          <SidebarUserInfo />
        </Suspense>
      </SheetContent>
    </Sheet>
  );
}
