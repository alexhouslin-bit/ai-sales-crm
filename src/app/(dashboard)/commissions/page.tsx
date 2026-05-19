import { Card } from "@/components/ui/card";
import { leaderboard } from "@/lib/data/mock-crm";
import { currency } from "@/lib/utils";

export default function CommissionsPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold text-primary">Commissions</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-normal">Clear earnings, approvals, and payouts.</h1>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {leaderboard.map((person) => (
          <Card key={person.name}>
            <p className="text-sm text-foreground/54">{person.name}</p>
            <p className="mt-3 text-2xl font-semibold">{currency(person.revenue * 0.08)}</p>
            <p className="mt-2 text-sm text-success">Estimated pending commission</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
