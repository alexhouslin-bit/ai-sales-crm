import {
  BarChart3,
  Bell,
  ContactRound,
  Gauge,
  KanbanSquare,
  Settings,
  Target,
  Trophy,
  WalletCards
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: Gauge },
  { href: "/pipeline", label: "Pipeline", icon: KanbanSquare },
  { href: "/contacts", label: "Contacts", icon: ContactRound },
  { href: "/tasks", label: "Tasks", icon: Target },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/commissions", label: "Commissions", icon: WalletCards },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function Sidebar({ className }: { className?: string }) {
  return (
    <aside
      className={cn(
        "hidden min-h-screen w-72 border-r border-border bg-card/80 px-4 py-5 backdrop-blur xl:block",
        className
      )}
    >
      <Link href="/dashboard" className="flex items-center gap-3 px-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white">
          <Trophy className="h-5 w-5" />
        </span>
        <span>
          <span className="block text-base font-semibold">RevenueOS</span>
          <span className="block text-xs text-foreground/55">AI-ready sales CRM</span>
        </span>
      </Link>
      <nav className="mt-8 space-y-1">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-foreground/72 transition hover:bg-muted hover:text-foreground"
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
