"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { PipelineCard } from "@/components/pipeline/pipeline-card";
import { currency, cn } from "@/lib/utils";
import type { Lead, PipelineStageName } from "@/types/crm";

export function PipelineColumn({
  stage,
  leads,
  onOpenLead
}: {
  stage: PipelineStageName;
  leads: Lead[];
  onOpenLead: (lead: Lead) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage, data: { type: "stage", stage } });
  const total = leads.reduce((sum, lead) => sum + lead.estimatedValue, 0);

  return (
    <section ref={setNodeRef} className="w-[86vw] shrink-0 sm:w-[22rem]">
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold">{stage}</h2>
          <p className="text-xs text-foreground/52">
            {leads.length} leads · {currency(total)}
          </p>
        </div>
        <span className="rounded-md bg-muted px-2 py-1 text-xs font-semibold">{leads.length}</span>
      </div>

      <SortableContext items={leads.map((lead) => lead.id)} strategy={verticalListSortingStrategy}>
        <div
          className={cn(
            "min-h-96 space-y-3 rounded-lg border border-dashed border-transparent p-1 transition",
            isOver && "border-primary/35 bg-primary/5"
          )}
        >
          {leads.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-card/50 p-5 text-sm text-foreground/44">
              Drop leads here.
            </div>
          ) : (
            leads.map((lead) => <PipelineCard key={lead.id} lead={lead} onOpen={onOpenLead} />)
          )}
        </div>
      </SortableContext>
    </section>
  );
}
