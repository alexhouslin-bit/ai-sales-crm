import { TrendingUp, TriangleAlert, Trophy, UsersRound } from "lucide-react";
import { Card } from "@/components/ui/card";
import { currency } from "@/lib/utils";
import type { Lead } from "@/types/crm";

export function PipelineAnalytics({ leads }: { leads: Lead[] }) {
  const openLeads = leads.filter((lead) => lead.stage !== "Closed Won" && lead.stage !== "Closed Lost");
  const pipelineValue = openLeads.reduce((sum, lead) => sum + lead.estimatedValue, 0);
  const overdue = leads.filter((lead) => lead.nextFollowUpDate === "Overdue").length;
  const weightedValue = openLeads.reduce((sum, lead) => sum + lead.estimatedValue * (lead.leadScore / 100), 0);
  const conversion = Math.round((leads.filter((lead) => lead.stage === "Closed Won").length / Math.max(leads.length, 1)) * 100);

  const metrics = [
    { label: "Open Pipeline", value: currency(pipelineValue), detail: `${openLeads.length} active deals`, icon: TrendingUp },
    { label: "Weighted Forecast", value: currency(weightedValue), detail: "Lead-score adjusted", icon: Trophy },
    { label: "Follow-Up Risk", value: String(overdue), detail: "Overdue right now", icon: TriangleAlert },
    { label: "Conversion", value: `${conversion}%`, detail: "Closed-won ratio", icon: UsersRound }
  ];

  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <Card key={metric.label} className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-foreground/45">{metric.label}</p>
              <p className="mt-2 text-2xl font-semibold">{metric.value}</p>
              <p className="mt-1 text-sm text-foreground/52">{metric.detail}</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/12 text-primary">
              <metric.icon className="h-4 w-4" />
            </span>
          </div>
        </Card>
      ))}
    </section>
  );
}
