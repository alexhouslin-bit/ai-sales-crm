"use client";

import { Filter, Plus, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import type { PipelineSort, PipelineView } from "@/types/crm";

type PipelineToolbarProps = {
  query: string;
  onQueryChange: (value: string) => void;
  activeView: string;
  onViewChange: (value: string) => void;
  sort: PipelineSort;
  onSortChange: (value: PipelineSort) => void;
  views: PipelineView[];
  onCreateLead: () => void;
};

export function PipelineToolbar({
  query,
  onQueryChange,
  activeView,
  onViewChange,
  sort,
  onSortChange,
  views,
  onCreateLead
}: PipelineToolbarProps) {
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "/" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {
        event.preventDefault();
        searchRef.current?.focus();
      }

      if (event.key === "Escape" && document.activeElement === searchRef.current) {
        onQueryChange("");
        searchRef.current?.blur();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onQueryChange]);

  return (
    <div className="premium-surface rounded-lg p-3">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-border bg-background px-3">
          <Search className="h-4 w-4 text-foreground/45" />
          <input
            ref={searchRef}
            aria-label="Search pipeline"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-foreground/40"
            placeholder="Search leads, companies, tags, agents..."
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 xl:pb-0">
          {views.map((view) => (
            <button
              key={view.id}
              type="button"
              onClick={() => onViewChange(view.id)}
              className={`h-10 shrink-0 rounded-md px-3 text-sm font-medium transition ${
                activeView === view.id
                  ? "bg-primary text-white shadow-lg shadow-primary/20"
                  : "bg-muted text-foreground/62 hover:text-foreground"
              }`}
              title={view.description}
            >
              {view.name}
            </button>
          ))}
        </div>

        <label className="flex h-10 shrink-0 items-center gap-2 rounded-md border border-border bg-card px-3 text-sm">
          <SlidersHorizontal className="h-4 w-4 text-foreground/50" />
          <select
            aria-label="Sort pipeline"
            value={sort}
            onChange={(event) => onSortChange(event.target.value as PipelineSort)}
            className="bg-transparent text-sm outline-none"
          >
            <option value="priority">Priority</option>
            <option value="value">Deal value</option>
            <option value="follow-up">Follow-up</option>
            <option value="activity">Activity</option>
            <option value="score">Lead score</option>
          </select>
        </label>

        <Button variant="secondary" className="shrink-0">
          <Filter className="h-4 w-4" />
          Filters
        </Button>
        <Button className="shrink-0" onClick={onCreateLead}>
          <Plus className="h-4 w-4" />
          Lead
        </Button>
      </div>
    </div>
  );
}
