import { ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type KpiCardProps = {
  label: string;
  value: string;
  detail: string;
  tone?: "primary" | "success" | "warning" | "neutral";
};

export function KpiCard({ label, value, detail, tone = "neutral" }: KpiCardProps) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-foreground/58">{label}</p>
          <p className="mt-3 text-2xl font-semibold tracking-normal md:text-3xl">{value}</p>
        </div>
        <span
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-md",
            tone === "primary" && "bg-primary/12 text-primary",
            tone === "success" && "bg-success/12 text-success",
            tone === "warning" && "bg-warning/14 text-warning",
            tone === "neutral" && "bg-muted text-foreground/70"
          )}
        >
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-4 text-sm text-foreground/56">{detail}</p>
    </Card>
  );
}
