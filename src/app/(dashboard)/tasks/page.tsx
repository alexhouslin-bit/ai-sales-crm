import { CalendarDays } from "lucide-react";
import { Card } from "@/components/ui/card";
import { tasks } from "@/lib/data/mock-crm";

export default function TasksPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold text-primary">Tasks</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-normal">Follow-ups that do not slip.</h1>
      </div>
      <div className="grid gap-3">
        {tasks.map((task) => (
          <Card key={task.id} className="flex items-start gap-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/12 text-primary">
              <CalendarDays className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                <div>
                  <h2 className="font-semibold">{task.title}</h2>
                  <p className="mt-1 text-sm text-foreground/54">{task.owner} · {task.due}</p>
                </div>
                <span className="w-fit rounded-md bg-warning/14 px-2 py-1 text-xs font-semibold text-warning">
                  {task.priority}
                </span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
