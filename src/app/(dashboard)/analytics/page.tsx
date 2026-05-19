import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { SourceChart } from "@/components/dashboard/source-chart";

export default function AnalyticsPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold text-primary">Analytics</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-normal">Performance by trend, source, and team.</h1>
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.6fr_0.9fr]">
        <RevenueChart />
        <SourceChart />
      </div>
    </div>
  );
}
