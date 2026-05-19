import { BellRing } from "lucide-react";
import { Card } from "@/components/ui/card";

const notifications = [
  "Jon Bell follow-up is overdue.",
  "Maya Johnson moved to Negotiation.",
  "Nina Patel booked a meeting for Mitchell Auto Group."
];

export default function NotificationsPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold text-primary">Notifications</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-normal">Realtime alerts for the work that matters.</h1>
      </div>
      <div className="grid gap-3">
        {notifications.map((notification) => (
          <Card key={notification} className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/12 text-primary">
              <BellRing className="h-4 w-4" />
            </span>
            <p className="text-sm font-medium">{notification}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
