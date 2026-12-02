import { Suspense } from "react";
import { DashboardPageHeader } from "@/components/dashboard/layout/page-header";
import { PlanCard, PlanCardSkeleton } from "@/components/dashboard/plan-card";

export default function DashboardPage() {
  return (
    <>
      <DashboardPageHeader title="Dashboard" />
      <div className="grid max-w-3xl gap-6">
        <Suspense fallback={<PlanCardSkeleton />}>
          <PlanCard />
        </Suspense>
      </div>
    </>
  );
}
