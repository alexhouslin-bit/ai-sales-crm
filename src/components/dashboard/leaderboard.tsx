import { Card } from "@/components/ui/card";
import { leaderboard } from "@/lib/data/mock-crm";
import { currency } from "@/lib/utils";

export function Leaderboard() {
  return (
    <Card>
      <h2 className="text-lg font-semibold">Team Leaderboard</h2>
      <div className="mt-5 space-y-3">
        {leaderboard.map((person, index) => (
          <div key={person.name} className="rounded-md bg-muted p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-card text-sm font-semibold">
                  {index + 1}
                </span>
                <div>
                  <p className="text-sm font-semibold">{person.name}</p>
                  <p className="text-xs text-foreground/54">{currency(person.revenue)}</p>
                </div>
              </div>
              <span className="text-sm font-semibold text-success">{person.attainment}%</span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
