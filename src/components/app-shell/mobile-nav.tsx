"use client";

import { ContactRound, Gauge, KanbanSquare, Menu, Target } from "lucide-react";
import Link from "next/link";

const nav = [
  { href: "/dashboard", label: "Home", icon: Gauge },
  { href: "/pipeline", label: "Pipeline", icon: KanbanSquare },
  { href: "/tasks", label: "Tasks", icon: Target },
  { href: "/contacts", label: "Contacts", icon: ContactRound },
  { href: "/settings", label: "More", icon: Menu }
];

export function MobileNav() {
  return (
    <nav className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-5 rounded-lg border border-border bg-card/92 p-1 shadow-premium backdrop-blur xl:hidden">
      {nav.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="flex flex-col items-center gap-1 rounded-md px-2 py-2 text-[11px] font-medium text-foreground/65 hover:bg-muted hover:text-foreground"
        >
          <item.icon className="h-4 w-4" />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
