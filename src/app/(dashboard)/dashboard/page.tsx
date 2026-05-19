import { LiveDashboard } from "@/components/dashboard/live-dashboard";

export default function DashboardPage() {
  return (
    <div className="space-y-5">
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold text-primary">Executive dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-normal md:text-4xl">
            Sales performance, without the clutter.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-foreground/58">
            Track pipeline health, follow-up discipline, commissions, and team execution from one fast operating view.
          </p>
        </div>
      </section>

      <LiveDashboard />
    </div>
  );
}
