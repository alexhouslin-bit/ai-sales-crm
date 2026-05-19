import { Card } from "@/components/ui/card";

const settings = [
  "Organization profile",
  "Branding",
  "Team management",
  "Roles and permissions",
  "Pipeline stages",
  "Targets",
  "Commission rules",
  "Notification preferences"
];

export default function SettingsPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold text-primary">Settings</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-normal">Control the operating model.</h1>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {settings.map((item) => (
          <Card key={item}>
            <h2 className="font-semibold">{item}</h2>
            <p className="mt-2 text-sm text-foreground/56">Configured per organization with role-aware access.</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
