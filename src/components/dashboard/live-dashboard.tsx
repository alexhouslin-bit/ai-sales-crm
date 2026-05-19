"use client";

import { ActivityTimeline } from "@/components/dashboard/activity-timeline";
import { FollowUpList } from "@/components/dashboard/follow-up-list";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { Leaderboard } from "@/components/dashboard/leaderboard";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { SourceChart } from "@/components/dashboard/source-chart";
import { Card } from "@/components/ui/card";
import { usePipelineData } from "@/hooks/use-pipeline-data";
import { currency } from "@/lib/utils";

export function LiveDashboard() {
  const { leads, loading, organization, mode } = usePipelineData();
  const openLeads = leads.filter((lead) => lead.stage !== "Closed Won" && lead.stage !== "Closed Lost");
  const wonRevenue = leads
    .filter((lead) => lead.stage === "Closed Won")
    .reduce((sum, lead) => sum + lead.estimatedValue, 0);
  const pipelineValue = openLeads.reduce((sum, lead) => sum + lead.estimatedValue, 0);
  const meetings = leads.filter((lead) => lead.stage === "Meeting Scheduled").length;
  const overdue = leads.filter((lead) => lead.nextFollowUpDate === "Overdue").length;
  const conversionRate = leads.length ? (leads.filter((lead) => lead.stage === "Closed Won").length / leads.length) * 100 : 0;

  if (loading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="h-32 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card/70 px-4 py-3 text-sm">
        <span className="font-medium">{organization ? organization.name : "Preview workspace"}</span>
        <span className="rounded-md bg-muted px-2 py-1 text-xs font-semibold uppercase text-foreground/56">{mode}</span>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Closed Revenue" value={currency(wonRevenue)} detail="Closed-won revenue from live leads" tone="primary" />
        <KpiCard label="Pipeline Value" value={currency(pipelineValue)} detail={`${openLeads.length} active opportunities`} tone="success" />
        <KpiCard label="Conversion Rate" value={`${conversionRate.toFixed(1)}%`} detail="Current closed-won ratio" />
        <KpiCard label="Follow-Up Risk" value={String(overdue)} detail={`${meetings} meetings currently booked`} tone="warning" />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.6fr_0.9fr]">
        <RevenueChart />
        <SourceChart />
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        <Leaderboard />
        <ActivityTimeline />
        <FollowUpList />
      </section>
    </div>
  );
}
