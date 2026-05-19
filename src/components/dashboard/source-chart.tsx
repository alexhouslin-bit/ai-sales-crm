"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card } from "@/components/ui/card";
import { sourceMix } from "@/lib/data/mock-crm";

const colors = ["#2563eb", "#14b8a6", "#f59e0b", "#64748b"];

export function SourceChart() {
  return (
    <Card className="min-h-[340px]">
      <h2 className="text-lg font-semibold">Lead Sources</h2>
      <p className="text-sm text-foreground/56">Where pipeline value is coming from.</p>
      <div className="mt-5 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={sourceMix} dataKey="value" nameKey="name" innerRadius={54} outerRadius={82} paddingAngle={4}>
              {sourceMix.map((entry, index) => (
                <Cell key={entry.name} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: 8
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {sourceMix.map((source, index) => (
          <div key={source.name} className="flex items-center gap-2 rounded-md bg-muted px-3 py-2 text-sm">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors[index] }} />
            <span className="min-w-0 flex-1 truncate">{source.name}</span>
            <span className="font-semibold">{source.value}%</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
