import { MobileSidebar } from "@/components/dashboard/layout/mobile-sidebar";
import { Separator } from "@/components/ui/separator";

export function DashboardPageHeader({ title }: { title: string }) {
  return (
    <div>
      <div className="flex items-center gap-6">
        <MobileSidebar />
        <h1 className="text-lg font-semibold md:text-4xl">{title}</h1>
      </div>
      <Separator className="relative my-8 bg-border after:absolute after:left-2 after:h-px after:w-[248px] after:bg-linear-to-r/srgb after:from-transparent after:from-15% after:via-highlight/60 after:via-50% after:to-transparent after:to-85%" />
    </div>
  );
}
