import { MobileSidebar } from "@/components/dashboard/layout/mobile-sidebar";

export function DashboardPageHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-4 border-b border-border pb-8">
      <MobileSidebar />
      <h1 className="font-display text-[32px] leading-tight font-semibold tracking-[-0.02em] md:text-[40px]">{title}</h1>
    </div>
  );
}
