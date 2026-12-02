import { MobileSidebar } from "@/components/dashboard/layout/mobile-sidebar";
import { Separator } from "@/components/ui/separator";

export function DashboardPageHeader({ title }: { title: string }) {
  return (
    <div>
      <div className="flex items-center gap-6">
        <MobileSidebar />
        <h1 className="text-lg font-semibold md:text-4xl">{title}</h1>
      </div>
      <Separator className="dashboard-header-highlight relative my-8 bg-border" />
    </div>
  );
}
