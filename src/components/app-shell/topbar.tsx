import { Bell, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function Topbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/82 px-4 py-3 backdrop-blur md:px-6">
      <div className="mx-auto flex max-w-7xl items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex h-11 items-center gap-2 rounded-lg border border-border bg-card px-3">
            <Search className="h-4 w-4 text-foreground/45" />
            <input
              aria-label="Search CRM"
              className="w-full bg-transparent text-sm outline-none placeholder:text-foreground/40"
              placeholder="Search leads, clients, notes..."
            />
          </div>
        </div>
        <Button className="hidden sm:inline-flex">
          <Plus className="h-4 w-4" />
          Lead
        </Button>
        <Button variant="secondary" size="icon" aria-label="Notifications" title="Notifications">
          <Bell className="h-4 w-4" />
        </Button>
        <ThemeToggle />
      </div>
    </header>
  );
}
