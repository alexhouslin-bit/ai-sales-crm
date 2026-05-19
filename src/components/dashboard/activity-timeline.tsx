import { Card } from "@/components/ui/card";
import { activities } from "@/lib/data/mock-crm";

export function ActivityTimeline() {
  return (
    <Card>
      <h2 className="text-lg font-semibold">Recent Activity</h2>
      <div className="mt-5 space-y-4">
        {activities.map((activity) => (
          <div key={activity.id} className="flex gap-3">
            <span className="mt-1 h-2.5 w-2.5 rounded-full bg-primary" />
            <div className="min-w-0 flex-1">
              <p className="text-sm">
                <span className="font-semibold">{activity.actor}</span>{" "}
                <span className="text-foreground/56">{activity.action}</span>{" "}
                <span>{activity.target}</span>
              </p>
              <p className="mt-1 text-xs text-foreground/48">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
