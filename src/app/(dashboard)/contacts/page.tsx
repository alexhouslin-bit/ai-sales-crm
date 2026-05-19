import { Mail, Phone } from "lucide-react";
import { Card } from "@/components/ui/card";
import { leads } from "@/lib/data/mock-crm";

export default function ContactsPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold text-primary">Contacts</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-normal">Relationship memory for every client.</h1>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {leads.map((lead) => (
          <Card key={lead.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-semibold">{lead.fullName}</h2>
                <p className="text-sm text-foreground/54">{lead.company}</p>
              </div>
              <span className="rounded-md bg-success/12 px-2 py-1 text-xs font-semibold text-success">
                {lead.relationshipScore}
              </span>
            </div>
            <div className="mt-5 space-y-2 text-sm text-foreground/62">
              <p className="flex items-center gap-2"><Mail className="h-4 w-4" />{lead.email}</p>
              <p className="flex items-center gap-2"><Phone className="h-4 w-4" />{lead.phone}</p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {lead.tags.map((tag) => (
                <span key={tag} className="rounded-md bg-muted px-2 py-1 text-xs">{tag}</span>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
