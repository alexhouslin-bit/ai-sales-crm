import { AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { tasks } from "@/lib/data/mock-crm";

export function FollowUpList() {
  return (
    <Card>
      <h2 className="text-lg font-semibold">Follow-Up Risk</h2>
      <div className="mt-5 space-y-3">
        {tasks.map((task) => (
          <div key={task.id} className="flex items-start gap-3 rounded-md bg-muted p-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 text-warning" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{task.title}</p>
              <p className="mt-1 text-xs text-foreground/52">
                {task.owner} · {task.due}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
